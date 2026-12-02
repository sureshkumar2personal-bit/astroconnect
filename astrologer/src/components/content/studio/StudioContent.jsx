import * as C from '@/hooks/useStudio.js';
import PostsList from './PostsList.jsx';
import TemplatesView from './TemplatesView.jsx';
import HistoryView from './HistoryView.jsx';

const SUBTABS = [['posts', 'Your content'], ['templates', 'Templates'], ['history', 'Delivery history']];

/** Content Studio: the "What do you want to post?" picker (opened by Create post) and Your content / Templates / Delivery history. */
export default function StudioContent({ s, ui, createOpen }) {
  const types = [
    ['Text post', 'An update or tip', () => C.startNew('general', { mode: 'text' })],
    ['Image post', 'A photo with a caption', () => C.startNew('general', { mode: 'both' })],
    ['Daily prediction', 'Rasi-wise or general', () => C.startPrediction('daily')],
    ['Weekly prediction', 'Week ahead', () => C.startPrediction('weekly')],
    ['Monthly prediction', 'Month ahead', () => C.startPrediction('monthly')],
    ['Special', 'Festival or event', () => C.startPrediction('special')],
    ['From a template', 'Start from a saved post', () => C.set({ contentTab: 'templates' })],
  ];
  return (
    <div className="cs-stack cs-stack--lg">
      {createOpen && (
        <section className="cs-card cs-picker" aria-label="Choose a post type">
          <span className="cs-picker__lbl">What do you want to post?</span>
          <div className="cs-picker__grid">
            {types.map(([label, hint, go]) => <button type="button" key={label} className="cs-typebtn" onClick={go}><b>{label}</b><small>{hint}</small></button>)}
          </div>
        </section>
      )}
      <section className="cs-card cs-pcard" aria-label="Content">
        <div className="cs-ptabs" role="tablist" aria-label="Content Studio views">
          {SUBTABS.map(([id, label]) => (
            <button type="button" role="tab" key={id} className="cs-ptab" aria-selected={s.contentTab === id} onClick={() => C.set({ contentTab: id })}>
              {label}{id === 'posts' && <span className="cs-chip__n">{s.posts.length}</span>}
            </button>
          ))}
        </div>
        {s.contentTab === 'posts' && <PostsList s={s} ui={ui} />}
        {s.contentTab === 'templates' && <div className="cs-pbody"><TemplatesView /></div>}
        {s.contentTab === 'history' && <div className="cs-pbody"><HistoryView s={s} /></div>}
      </section>
    </div>
  );
}
