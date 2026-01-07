const { parse } = require('./parser.js');
const { extractFormula } = require('./extract.js');

// This function is a heuristic to identify a common pattern of self-application
// used for recursion in lambda calculus. It looks for the specific structure:
// ((lambda (f) (f f)) (lambda (f) ...))
const isRecursiveCallPattern = (node) => {
    if (node && node.type === 'APP' && node.left && node.left.type === 'APP' && node.left.left && node.left.left.type === 'ABS' && node.left.right && node.left.right.type === 'ABS') {
        const firstAbs = node.left.left;
        if (firstAbs.body && firstAbs.body.type === 'APP' && firstAbs.body.left && firstAbs.body.right && firstAbs.body.left.name === firstAbs.param && firstAbs.body.right.name === firstAbs.param) {
            return true;
        }
    }
    return false;
};

const traverse = (node, visitor) => {
    const stack = [node];
    while (stack.length > 0) {
        const currentNode = stack.pop();
        if (!currentNode) continue;

        visitor(currentNode);

        if (currentNode.type === 'ABS') {
            stack.push(currentNode.body);
        }
        if (currentNode.type === 'APP') {
            stack.push(currentNode.right);
            stack.push(currentNode.left);
        }
    }
};

const analyze = (ast) => {
    const recursiveNodes = [];
    traverse(ast, (node) => {
        if (isRecursiveCallPattern(node)) {
            recursiveNodes.push(node);
        }
    });
    return recursiveNodes;
};


if (require.main === module) {
    (async () => {
        const testCode = `
        ((lambda (f) (f f))
         (lambda (f)
           (lambda (n)
             (if (= n 0)
                 1
                 (* n ((f f) (- n 1)))))))
        `;
        const ast = parse(testCode);
        const recursiveNodes = analyze(ast);
        console.log('Found recursive nodes:', recursiveNodes.length);
        console.log(JSON.stringify(recursiveNodes, null, 2));

        // Re-extract the formula and analyze it
        const formula = await extractFormula();
        if(formula) {
            const formulaAst = parse(formula);
            const formulaRecursiveNodes = analyze(formulaAst);
            console.log('Found recursive nodes in formula:', formulaRecursiveNodes.length);
        }
    })();
}

module.exports = { analyze, isRecursiveCallPattern, traverse };