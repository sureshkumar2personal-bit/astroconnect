import Icon from '../../../components/icons.jsx';

// Export PDF / Excel for a People directory (Users, Astrologers, Assistants).
// Sits in the directory header, the same place every other Platform Admin
// list keeps its export buttons. Exports the currently filtered records.
export default function DirectoryExport({ label, exporting, disabled, onExport }) {
  return (
    <div className="u-toolbar__export" role="group" aria-label={label}>
      <button type="button" className="u-btn" onClick={() => onExport('pdf')} disabled={disabled || Boolean(exporting)} aria-busy={exporting === 'pdf'}>
        <Icon name="download" size={16} />
        {exporting === 'pdf' ? 'Preparing PDF…' : 'Export PDF'}
      </button>
      <button type="button" className="u-btn" onClick={() => onExport('excel')} disabled={disabled || Boolean(exporting)} aria-busy={exporting === 'excel'}>
        <Icon name="download" size={16} />
        {exporting === 'excel' ? 'Preparing Excel…' : 'Export Excel'}
      </button>
    </div>
  );
}
