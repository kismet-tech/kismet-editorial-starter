export function TextWordmark({
    name,
    emphasis,
}: {
    readonly name: string;
    readonly emphasis?: string;
}) {
    return (
        <>
            {name}
            {emphasis && <em>{emphasis}</em>}
        </>
    );
}
