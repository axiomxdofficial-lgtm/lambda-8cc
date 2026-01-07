const fs = require('fs');
const unzipper = require('unzipper');

const extractFormula = async () => {
    try {
        const directory = await unzipper.Open.file('bin/lambda-8cc.lam.zip');
        const file = directory.files.find(d => d.path === 'lambda-8cc.lam');
        const content = await file.buffer();
        return content.toString('utf-8');
    } catch (error) {
        console.error('Error extracting formula:', error);
        return null;
    }
};

if (require.main === module) {
  extractFormula().then(formula => {
    if (formula) {
        console.log('Formula extracted successfully.');
        console.log('Formula length:', formula.length);
    }
  });
}

module.exports = { extractFormula };