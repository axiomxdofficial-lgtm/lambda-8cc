// A recursive descent parser for lambda calculus

const parse = (input) => {
    let tokens = input.match(/\(|\)|\\|\.|\w+/g) || [];
    let position = 0;

    const peek = () => tokens[position];
    const consume = () => tokens[position++];

    const parsePrimary = () => {
      if (peek() === '(') {
        consume(); // '('
        const expr = parseApplication();
        if (consume() !== ')') throw new Error('Expected )');
        return expr;
      }
      if (peek() === '\\') {
        consume(); // '\'
        const param = consume();
        if (consume() !== '.') throw new Error('Expected . after parameter');
        const body = parseApplication();
        return { type: 'ABS', param, body };
      }
      return { type: 'VAR', name: consume() };
    };

    const parseApplication = () => {
        let expr = parsePrimary();
        while (position < tokens.length && peek() !== ')') {
            expr = { type: 'APP', left: expr, right: parsePrimary() };
        }
        return expr;
    }

    return parseApplication();
  };

  if (require.main === module) {
    const testCases = {
        'x': { type: 'VAR', name: 'x' },
        '\\x.x': { type: 'ABS', param: 'x', body: { type: 'VAR', name: 'x' } },
        '(x y)': { type: 'APP', left: { type: 'VAR', name: 'x' }, right: { type: 'VAR', name: 'y' } },
        '(\\x.x) y': { type: 'APP', left: { type: 'ABS', param: 'x', body: { type: 'VAR', name: 'x' } }, right: { type: 'VAR', name: 'y' } },
        '(\\x.\\y.x y) z': {
            type: 'APP',
            left: {
                type: 'ABS',
                param: 'x',
                body: {
                    type: 'ABS',
                    param: 'y',
                    body: { type: 'APP', left: { type: 'VAR', name: 'x' }, right: { type: 'VAR', name: 'y' } }
                }
            },
            right: { type: 'VAR', name: 'z' }
        },
        'x y z': {
            type: 'APP',
            left: { type: 'APP', left: { type: 'VAR', name: 'x' }, right: { type: 'VAR', name: 'y' } },
            right: { type: 'VAR', name: 'z' }
        }
    };

    for (const [test, expected] of Object.entries(testCases)) {
      console.log(`Parsing: ${test}`);
      const result = parse(test);
      try {
        require('assert').deepStrictEqual(result, expected);
        console.log('  Passed!');
      } catch (error) {
        console.error('  Failed:', error.message);
        console.log('  Expected:', JSON.stringify(expected, null, 2));
        console.log('  Actual:  ', JSON.stringify(result, null, 2));
      }
    }
  }

  module.exports = { parse };