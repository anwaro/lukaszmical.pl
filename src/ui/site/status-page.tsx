import {Prompt} from './site-parts';

type Props = PWC<{
    code: string;
    command: string;
    output: string;
    description: string;
}>;

// Shared layout for the 404 and 500 pages: a command, its output, the status
// code and a description, then whatever action(s) are passed as children.
export function StatusPage({code, command, output, description, children}: Props) {
    return (
        <section className="flex flex-col items-start gap-7 py-[clamp(56px,10vw,112px)]">
            <Prompt>{command}</Prompt>
            <p className="m-0 max-w-150 rounded-[10px] border border-line bg-panel px-5 py-4 font-term text-[13px] text-muted">
                {output}
            </p>
            <h1 className="m-0 font-term text-[clamp(56px,9vw,128px)] leading-none font-bold tracking-[-0.03em] text-accent">
                {code}
            </h1>
            <p className="m-0 max-w-135 text-[clamp(17px,1.4vw,19px)] text-soft">
                {description}
            </p>
            <div className="flex flex-wrap gap-3">{children}</div>
        </section>
    );
}
