// sym0="2172" sym1="2112" sym2="2112" sym3="2172" sym4="2052" sym5="2052" sym6="15996" sym8="15888" sym9="528" sym10="528" sym11="7696" sym12="528" sym13="528" sym14="15996"

// pour décoder:
// chaque symX est une ligne de 16 bits
// convertir en binaire, aligné à droite sur 16 bits (ajouter des 0 à gauche si nécessaire)
// puis chaque bit correspond à un pixel (1=allumé, 0=éteint)

export class Icon {
    // tableau de bits 16x16
    bits: number[];

    constructor(syms : { [key: string]: number }) {
        this.bits = new Array(16 * 16).fill(0);
        
        for (let i = 0; i < 16; i++) {
            const symKey = `sym${i}`;
            const symValue = syms[symKey] || 0;
            const binaryString = symValue.toString(2).padStart(16, '0');
            
            for (let j = 0; j < 16; j++) {
                this.bits[(15 - i) * 16 + (15 - j)] = parseInt(binaryString[j], 10);
            }
        }
    }

    toSvg(): string {
        const pixelSize = 1; // taille de chaque pixel
        const svgParts: string[] = [];
        svgParts.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${16 * pixelSize}" height="${16 * pixelSize}" viewBox="0 0 ${16 * pixelSize} ${16 * pixelSize}">`);
        
        for (let y = 0; y < 16; y++) {
            for (let x = 0; x < 16; x++) {
                const bit = this.bits[y * 16 + x];
                if (bit === 1) {
                    svgParts.push(`<rect x="${x * pixelSize}" y="${y * pixelSize}" width="${pixelSize}" height="${pixelSize}" fill="black"/>`);
                }
            }
        }
        
        svgParts.push(`</svg>`);
        return svgParts.join('');
    }

    toSyms(): { [key: string]: number } {
        const syms: { [key: string]: number } = {};
        
        for (let i = 0; i < 16; i++) {
            let symValue = 0;
            for (let j = 0; j < 16; j++) {
                const bit = this.bits[(15 - i) * 16 + (15 - j)];
                symValue = (symValue << 1) | bit;
            }
            if(symValue !== 0){
                syms[`sym${i}`] = symValue;
            }
        }
        
        return syms;
    }
}