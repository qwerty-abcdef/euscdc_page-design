// Website copy is plain text. Ampersands and section signs are never control codes.
export function richTextParts(value='') { return [{text:String(value??''),style:{}}]; }
