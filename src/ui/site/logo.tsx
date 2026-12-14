export function Logo({label}: {label: string}) {
    return (
        <svg
            role="img"
            aria-label={label}
            width="32"
            height="40"
            viewBox="0 0 40 50"
            fill="none"
        >
            <polygon fill="#032b57" points="0 25, 0 50, 10 37.5" />
            <polygon fill="#064a96" points="0 0, 0 25, 20 50, 30 37.5" />
            <polygon fill="#0a6bd7" points="40 0, 20 25, 30 37.5, 40 25" />
            <polygon fill="#63a0e3" points="40 25, 30 37.5, 40 50" />
        </svg>
    );
}
