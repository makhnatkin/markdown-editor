import ts from 'typescript';

export const BUILDER_METHODS = new Set([
    'addAction',
    'addInputRules',
    'addKeymap',
    'configureMd',
    'use',
]);

/** Checks that the receiver of a call has the `ExtensionBuilder` type. */
function isBuilder(checker, receiver) {
    return checker.getTypeAtLocation(receiver).getSymbol()?.getName() === 'ExtensionBuilder';
}

/** Records builder calls by the top-level declaration that contains them. */
export function collectBuilderCall(node, {index, owner}) {
    if (
        !owner ||
        !ts.isCallExpression(node) ||
        !ts.isPropertyAccessExpression(node.expression) ||
        !BUILDER_METHODS.has(node.expression.name.text) ||
        !isBuilder(index.checker, node.expression.expression)
    ) {
        return;
    }

    const calls = index.builderCalls.get(owner) ?? [];
    calls.push({method: node.expression.name.text, node});
    index.builderCalls.set(owner, calls);
}
