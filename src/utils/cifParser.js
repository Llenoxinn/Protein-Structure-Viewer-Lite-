import { isSolventResidue } from './residueData.js'
import { buildSequenceAndStats, classifySecondaryStructure, parsePDB } from './pdbParser.js'

function tokenizeCifLine(line) {
  const tokens = []
  let i = 0
  const n = line.length

  while (i < n) {
    while (i < n && (line[i] === ' ' || line[i] === '\t')) i++
    if (i >= n) break
    if (line[i] === '#') break

    const ch = line[i]
    if (ch === "'" || ch === '"') {
      const quote = ch
      i++
      const start = i
      while (i < n) {
        if (line[i] === quote && (i + 1 >= n || line[i + 1] === ' ' || line[i + 1] === '\t')) {
          break
        }
        i++
      }
      tokens.push(line.slice(start, i))
      if (i < n && line[i] === quote) i++
    } else {
      const start = i
      while (i < n && line[i] !== ' ' && line[i] !== '\t') i++
      tokens.push(line.slice(start, i))
    }
  }
  return tokens
}

function cleanCifValue(val) {
  if (!val || val === '?' || val === '.') return ''
  return val
}

export function isCifFormat(text, filename = '') {
  if (typeof filename === 'string' && /\.cif$/i.test(filename.trim())) return true
  if (!text) return false
  return /(?:^|\r?\n)data_\S+/i.test(text.slice(0, 4000)) && text.includes('_atom_site.')
}

export function parseCIF(cifText) {
  const lines = cifText.split(/\r?\n/)
  const atoms = []
  const helices = []
  const sheets = []
  const metadata = {
    idCode: '',
    classification: '',
    depositionDate: '',
    title: '',
    method: '',
    resolution: null,
  }

  let i = 0
  while (i < lines.length) {
    const trimmed = lines[i].trim()
    if (!trimmed || trimmed.startsWith('#')) {
      i++
      continue
    }

    if (trimmed.startsWith('_entry.id')) {
      const toks = tokenizeCifLine(trimmed)
      if (toks[1]) metadata.idCode = cleanCifValue(toks[1])
      i++
      continue
    }

    if (trimmed.startsWith('_struct.title')) {
      const toks = tokenizeCifLine(trimmed)
      if (toks[1]) {
        metadata.title = cleanCifValue(toks[1])
        i++
      } else if (i + 1 < lines.length && lines[i + 1].startsWith(';')) {
        const parts = [lines[i + 1].slice(1)]
        i += 2
        while (i < lines.length && !lines[i].startsWith(';')) {
          parts.push(lines[i])
          i++
        }
        metadata.title = parts.join(' ').replace(/\s+/g, ' ').trim()
        i++
      } else {
        i++
      }
      continue
    }

    if (trimmed.startsWith('_exptl.method')) {
      const toks = tokenizeCifLine(trimmed)
      if (toks[1]) metadata.method = cleanCifValue(toks[1])
      i++
      continue
    }

    if (trimmed.startsWith('_refine.ls_d_res_high') || trimmed.startsWith('_em_3d_reconstruction.resolution')) {
      const toks = tokenizeCifLine(trimmed)
      const val = parseFloat(cleanCifValue(toks[1]))
      if (!Number.isNaN(val) && metadata.resolution === null) metadata.resolution = val
      i++
      continue
    }

    if (trimmed === 'loop_') {
      i++
      const cols = []
      while (i < lines.length && lines[i].trim().startsWith('_')) {
        cols.push(lines[i].trim().split(/\s+/)[0])
        i++
      }

      if (cols.length === 0) continue

      const isAtomLoop = cols[0].startsWith('_atom_site.')
      const isHelixLoop = cols[0].startsWith('_struct_conf.')
      const isSheetLoop = cols[0].startsWith('_struct_sheet_range.')

      if (!isAtomLoop && !isHelixLoop && !isSheetLoop) {
        while (i < lines.length) {
          const t = lines[i].trim()
          if (t === 'loop_' || t.startsWith('_') || t.startsWith('data_') || t === '#') break
          i++
        }
        continue
      }

      const colIndex = new Map(cols.map((c, idx) => [c, idx]))

      while (i < lines.length) {
        const raw = lines[i]
        const t = raw.trim()
        if (!t || t === '#' || t === 'loop_' || t.startsWith('_') || t.startsWith('data_')) break
        if (t.startsWith('#')) {
          i++
          continue
        }

        const toks = tokenizeCifLine(raw)
        i++
        if (toks.length < cols.length) continue

        if (isAtomLoop) {
          const modelNum = cleanCifValue(toks[colIndex.get('_atom_site.pdbx_PDB_model_num')])
          if (modelNum && modelNum !== '1') continue

          const recordType = cleanCifValue(toks[colIndex.get('_atom_site.group_PDB')]) || 'ATOM'
          if (recordType !== 'ATOM' && recordType !== 'HETATM') continue

          const serial = parseInt(cleanCifValue(toks[colIndex.get('_atom_site.id')]), 10) || atoms.length + 1
          const name =
            cleanCifValue(toks[colIndex.get('_atom_site.label_atom_id')]) ||
            cleanCifValue(toks[colIndex.get('_atom_site.auth_atom_id')]) ||
            'C'
          const resName =
            cleanCifValue(toks[colIndex.get('_atom_site.label_comp_id')]) ||
            cleanCifValue(toks[colIndex.get('_atom_site.auth_comp_id')]) ||
            'UNK'
          const chainID =
            cleanCifValue(toks[colIndex.get('_atom_site.auth_asym_id')]) ||
            cleanCifValue(toks[colIndex.get('_atom_site.label_asym_id')]) ||
            'A'
          const resSeq = parseInt(
            cleanCifValue(toks[colIndex.get('_atom_site.auth_seq_id')]) ||
              cleanCifValue(toks[colIndex.get('_atom_site.label_seq_id')]),
            10,
          )
          const x = parseFloat(cleanCifValue(toks[colIndex.get('_atom_site.Cartn_x')]))
          const y = parseFloat(cleanCifValue(toks[colIndex.get('_atom_site.Cartn_y')]))
          const z = parseFloat(cleanCifValue(toks[colIndex.get('_atom_site.Cartn_z')]))
          const occupancy = parseFloat(cleanCifValue(toks[colIndex.get('_atom_site.occupancy')]))
          const bFactor = parseFloat(cleanCifValue(toks[colIndex.get('_atom_site.B_iso_or_equiv')]))
          const rawEl = cleanCifValue(toks[colIndex.get('_atom_site.type_symbol')])
          const element = (rawEl || name.replace(/[0-9]/g, '').charAt(0) || 'C').toUpperCase()

          if (Number.isNaN(x) || Number.isNaN(y) || Number.isNaN(z)) continue

          atoms.push({
            serial,
            name,
            resName,
            chainID,
            resSeq: Number.isNaN(resSeq) ? 0 : resSeq,
            x,
            y,
            z,
            element,
            recordType,
            occupancy: Number.isNaN(occupancy) ? 1.0 : occupancy,
            bFactor: Number.isNaN(bFactor) ? 0.0 : bFactor,
            isWater: isSolventResidue(resName),
            ss: 'coil',
          })
        } else if (isHelixLoop) {
          const confType = cleanCifValue(toks[colIndex.get('_struct_conf.conf_type_id')])
          if (!confType.toUpperCase().startsWith('HELX')) continue
          const chainID =
            cleanCifValue(toks[colIndex.get('_struct_conf.beg_auth_asym_id')]) ||
            cleanCifValue(toks[colIndex.get('_struct_conf.beg_label_asym_id')]) ||
            'A'
          const startSeq = parseInt(
            cleanCifValue(toks[colIndex.get('_struct_conf.beg_auth_seq_id')]) ||
              cleanCifValue(toks[colIndex.get('_struct_conf.beg_label_seq_id')]),
            10,
          )
          const endSeq = parseInt(
            cleanCifValue(toks[colIndex.get('_struct_conf.end_auth_seq_id')]) ||
              cleanCifValue(toks[colIndex.get('_struct_conf.end_label_seq_id')]),
            10,
          )
          if (!Number.isNaN(startSeq) && !Number.isNaN(endSeq)) {
            helices.push({ chainID, startSeq, endSeq })
          }
        } else if (isSheetLoop) {
          const chainID =
            cleanCifValue(toks[colIndex.get('_struct_sheet_range.beg_auth_asym_id')]) ||
            cleanCifValue(toks[colIndex.get('_struct_sheet_range.beg_label_asym_id')]) ||
            'A'
          const startSeq = parseInt(
            cleanCifValue(toks[colIndex.get('_struct_sheet_range.beg_auth_seq_id')]) ||
              cleanCifValue(toks[colIndex.get('_struct_sheet_range.beg_label_seq_id')]),
            10,
          )
          const endSeq = parseInt(
            cleanCifValue(toks[colIndex.get('_struct_sheet_range.end_auth_seq_id')]) ||
              cleanCifValue(toks[colIndex.get('_struct_sheet_range.end_label_seq_id')]),
            10,
          )
          if (!Number.isNaN(startSeq) && !Number.isNaN(endSeq)) {
            sheets.push({ chainID, startSeq, endSeq })
          }
        }
      }
      continue
    }

    i++
  }

  const secondaryStructure = { helices, sheets }
  for (let k = 0; k < atoms.length; k++) {
    if (atoms[k].recordType === 'ATOM') {
      atoms[k].ss = classifySecondaryStructure(atoms[k].chainID, atoms[k].resSeq, secondaryStructure)
    }
  }

  const stats = buildSequenceAndStats(atoms, secondaryStructure)
  return {
    atoms,
    ...stats,
    metadata,
    conectBonds: [],
  }
}

export function parseStructureText(text, filenameOrFormat = '') {
  if (filenameOrFormat === 'cif' || isCifFormat(text, filenameOrFormat)) {
    return parseCIF(text)
  }
  return parsePDB(text)
}
