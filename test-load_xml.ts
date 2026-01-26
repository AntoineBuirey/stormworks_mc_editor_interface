import { XMLFile } from './src/xml_file';
import * as fs from 'fs';


const testFilePath = 'test/test.xml';
const outFilePath = 'test/output.xml';

const xmlFile = new XMLFile(testFilePath);

// save it back as xml
const xmlOutput = xmlFile.save_XML();
fs.writeFileSync(outFilePath, xmlOutput, 'utf-8');

console.log(`Fichier XML sauvegardé dans ${outFilePath}`);