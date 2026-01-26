import { Icon } from './src/interfaces'

// Valeurs du commentaire en haut du fichier
const testSyms = {
    sym0: 2172,
    sym1: 2112,
    sym2: 2112,
    sym3: 2172,
    sym4: 2052,
    sym5: 2052,
    sym6: 15996,
    sym8: 15888,
    sym9: 528,
    sym10: 528,
    sym11: 7696,
    sym12: 528,
    sym13: 528,
    sym14: 15996
}

console.log('=== Test de la classe Icon ===\n')
console.log('Valeurs des symboles:')
console.log(testSyms)
console.log('\n')

const icon = new Icon(testSyms)

console.log('Représentation binaire (16x16):')
for (let y = 0; y < 16; y++) {
    let row = ''
    for (let x = 0; x < 16; x++) {
        const bit = icon.bits[y * 16 + x]
        row += bit === 1 ? '█' : '·'
    }
    console.log(row)
}

console.log('\n=== SVG généré ===')
console.log(icon.toSvg())

let new_syms = icon.toSyms()
if (JSON.stringify(new_syms) === JSON.stringify(testSyms)) {
    console.log('\nLa conversion vers syms est correcte.')
} else {
    console.log('\nErreur dans la conversion vers syms.')
    console.log('Nouveaux syms générés:')
    console.log(new_syms)
}