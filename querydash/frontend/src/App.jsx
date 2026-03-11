import React, { useReducer, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import Dashboard from './components/Dashboard.jsx';
import ChatInput from './components/ChatInput.jsx';
import QueryHistory from './components/QueryHistory.jsx';
import UploadCSV from './components/UploadCSV.jsx';
import { getTables, getAutoViz } from './api/client.js';

const initialState = {
	queries: [],
	dashboards: [],
	autoDashboards: [],
	isLoading: false,
	activeTable: null,
	uploadedTables: [],
	sessionId: uuidv4(),
	tables: [],
	rightPanelOpen: true
};

function reducer(state, action) {
	switch (action.type) {
		case 'ADD_QUERY':
			return { ...state, queries: [{ ...action.query, _ts: Date.now() }, ...state.queries] };
		case 'LINK_QUERY_DASHBOARD': {
			// Link a dashboard result to the most recent query with matching query text
			const queries = state.queries.map(q =>
				q.query === action.queryText && !q.dashboard
					? { ...q, dashboard: action.dashboard, chartType: action.dashboard.chartType }
					: q
			);
			return { ...state, queries };
		}
		case 'ADD_DASHBOARD':
			return { ...state, dashboards: [action.dashboard, ...state.dashboards] };
		case 'RESTORE_DASHBOARD': {
			// Re-add a dashboard from history if not already visible
			const exists = state.dashboards.some(d => d.id === action.dashboard.id);
			if (exists) return state;
			return { ...state, dashboards: [{ ...action.dashboard, id: action.dashboard.id + '_restored_' + Date.now() }, ...state.dashboards] };
		}
		case 'SET_LOADING':
			return { ...state, isLoading: action.isLoading };
		case 'SET_TABLES':
			return { ...state, tables: action.tables };
		case 'ADD_UPLOADED_TABLE':
			return { ...state, uploadedTables: [action.table, ...state.uploadedTables] };
		case 'TOGGLE_RIGHT_PANEL':
			return { ...state, rightPanelOpen: !state.rightPanelOpen };
		case 'CLEAR_HISTORY':
			return { ...state, queries: [], dashboards: [], autoDashboards: [] };
		case 'SET_AUTO_DASHBOARDS':
			return { ...state, autoDashboards: action.dashboards };
		case 'REMOVE_DASHBOARD':
			return { ...state, dashboards: state.dashboards.filter((_, idx) => idx !== action.idx) };
		default:
			return state;
	}
}

export default function App() {
	const [state, dispatch] = useReducer(reducer, initialState);
	const [autoVizLoaded, setAutoVizLoaded] = React.useState(false);

	useEffect(() => {
		getTables().then(res => {
			if (res.success) dispatch({ type: 'SET_TABLES', tables: res.tables });
		}).catch(() => {});
	}, [state.uploadedTables]);

	// Auto-visualize the active dataset on load or when dataset changes
	useEffect(() => {
		const table = state.uploadedTables.length > 0 ? state.uploadedTables[0] : null;
		setAutoVizLoaded(false);
		getAutoViz(table).then(res => {
			if (res.success && res.charts?.length) {
				dispatch({ type: 'SET_AUTO_DASHBOARDS', dashboards: res.charts });
			}
			setAutoVizLoaded(true);
		}).catch(() => setAutoVizLoaded(true));
	}, [state.uploadedTables]);

	const handleRemoveDashboard = (idx) => {
		dispatch({ type: 'REMOVE_DASHBOARD', idx });
	};

	const activeDataset = state.uploadedTables.length > 0
		? state.uploadedTables[0]
		: 'Nykaa Fashion';

	const totalRows = state.tables.reduce((sum, t) => sum + (t.rowCount || 0), 0);
	const totalCols = state.tables.reduce((sum, t) => sum + (t.columns?.length || 0), 0);

	return (
		<div className="flex flex-col h-screen bg-bg font-inter text-text" style={{ position: 'relative', zIndex: 1 }}>
			{/* ─── TOP NAV ─── */}
			<nav className="h-[58px] shrink-0 flex items-center justify-between px-5 border-b" style={{ background: '#111111', borderColor: 'rgba(255,255,255,0.07)' }}>
				<div className="flex items-center gap-3">
					{/* Logo mark */}
					<div className="w-10 h-10 rounded-[6px] flex items-center justify-center font-cormorant font-bold text-[18.5px]" 
						style={{ background: '#f7f5f2', color: '#0c0c0c' }}>
						C
					</div>
					<span className="font-cormorant font-semibold text-[21.5px] tracking-tight">
						<span style={{ color: '#f7f5f2' }}>Chart</span><span style={{ color: '#9a9590' }}>Mind</span>
					</span>
				</div>

				<div className="flex items-center gap-3">
					{/* Status pill */}
					<div className="flex items-center gap-2 px-3.5 py-1.5 rounded-[4px] border text-[17px] transition-theme cursor-default"
						style={{ background: 'transparent', borderColor: 'rgba(255,255,255,0.07)', color: '#9a9590' }}
						onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.22)'; e.currentTarget.style.color = '#f7f5f2'; }}
						onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'; e.currentTarget.style.color = '#9a9590'; }}>
						<span className="w-2 h-2 rounded-full bg-green shrink-0" />
						<span>{activeDataset} · CSV</span>
					</div>
					{/* Avatar */}
					<div className="w-[38px] h-[38px] rounded-[4px] flex items-center justify-center text-[16px] font-medium border" 
						style={{ borderColor: 'rgba(255,255,255,0.22)', background: '#1c1c1c', color: '#c8c4be' }}>
						AK
					</div>
				</div>
			</nav>

			{/* ─── MIDDLE ROW ─── */}
			<div className="flex flex-1 overflow-hidden">
				{/* ─── SIDEBAR ─── */}
				<aside className="shrink-0 bg-surface flex flex-col overflow-hidden" style={{ width: '260px', minWidth: '260px', maxWidth: '260px', borderRight: '1px solid rgba(255,255,255,0.07)' }}>
					<UploadCSV dispatch={dispatch} />

					{/* Divider */}
					<div className="h-px mx-4" style={{ background: 'rgba(255,255,255,0.07)' }} />

					{/* Dataset card */}
					<div className="mx-3 my-3 p-3 rounded-[8px] border"
						style={{
							background: '#161616',
							borderColor: 'rgba(255,255,255,0.09)',
						}}>
						<div className="font-cormorant font-semibold text-[17.5px]" style={{ color: '#f7f5f2' }}>{activeDataset}</div>
						<div className="text-[12px] mt-0.5" style={{ color: '#4a4744', fontWeight: 300 }}>Loaded · sales_data.csv</div>
						<div className="flex mt-2.5 rounded-[5px] overflow-hidden" style={{ border: '1px solid rgba(255,255,255,0.07)' }}>
							{[
								{ val: totalRows > 1000 ? `${(totalRows / 1000).toFixed(0)}k` : totalRows || '12k', label: 'ROWS' },
								{ val: totalCols || 18, label: 'COLS' },
								{ val: state.dashboards.length, label: 'CHARTS' },
							].map((s, i) => (
								<div key={s.label} className="flex-1 py-1.5 px-2 text-center" style={{ background: '#1c1c1c', borderRight: i < 2 ? '1px solid rgba(255,255,255,0.07)' : 'none' }}>
									<div className="text-[16.5px] font-medium" style={{ color: '#f7f5f2' }}>{s.val}</div>
									<div className="text-[10px] uppercase" style={{ color: '#4a4744', letterSpacing: '1px' }}>{s.label}</div>
								</div>
							))}
						</div>
					</div>

					{/* Divider */}
					<div className="h-px mx-4" style={{ background: 'rgba(255,255,255,0.07)' }} />

					{/* History */}
					<QueryHistory queries={state.queries} dispatch={dispatch} />

					{/* Sidebar footer */}
					<div className="mt-auto shrink-0 px-4 py-3" style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}>
						<div className="text-[15px] leading-relaxed" style={{ color: '#4a4744' }}>
							<span className="font-cormorant font-semibold text-[16px]" style={{ color: '#4a4744' }}>Chart<span style={{ color: '#4a4744' }}>Mind</span></span>
							<span className="ml-1.5 text-[13px] bg-surface2 px-1.5 py-0.5 rounded-[4px]">v1.0</span>
						</div>
						<div className="text-[14px] mt-1" style={{ color: 'rgba(74,71,68,0.6)', fontWeight: 300 }}>© 2026 · Built with Groq AI</div>
					</div>
				</aside>

				{/* ─── MAIN PANEL ─── */}
				<main className="flex-1 flex flex-col min-h-0 min-w-0" style={{ background: 'var(--bg)', position: 'relative' }}>
					{/* Faint center glow */}
					<div style={{ position: 'absolute', top: '30%', left: '50%', transform: 'translate(-50%, -50%)', width: 500, height: 300, background: 'radial-gradient(ellipse, rgba(255,255,255,0.018) 0%, transparent 70%)', pointerEvents: 'none' }} />
					{/* Decorative corner arc */}
					<div style={{ position: 'absolute', top: 0, right: 0, width: 320, height: 320, borderLeft: '1px solid rgba(255,255,255,0.04)', borderBottom: '1px solid rgba(255,255,255,0.04)', borderRadius: '0 0 0 320px', pointerEvents: 'none' }} />
					<div className="flex-1 overflow-y-auto">
						<Dashboard dashboards={state.dashboards} autoDashboards={state.autoDashboards || []} autoVizLoaded={autoVizLoaded} onRemove={handleRemoveDashboard} dispatch={dispatch} />
					</div>
					<div className="shrink-0">
						<ChatInput state={state} dispatch={dispatch} />
					</div>
				</main>
			</div>
		</div>
	);
}
