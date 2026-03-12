export default function Toast({ message, type }) {
    return (
        <div className={`toast toast-${type}`}>
            <span className="material-symbols-outlined">
                {type === 'success' ? 'check_circle' : type === 'error' ? 'report' : 'info'}
            </span>
            <span>{message}</span>
        </div>
    );
}
