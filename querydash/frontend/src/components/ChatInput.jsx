import React, { useState, useRef, useEffect } from 'react';
import { sendQuery } from '../api/client.js';
import { v4 as uuidv4 } from 'uuid';
import LoadingState from './LoadingState.jsx';

export default function ChatInput({ state, dispatch }) {
	const [input, setInput] = useState('');
	const [loading, setLoading] = useState(false);
	const textareaRef = useRef();

	// Auto-resize textarea
	useEffect(() => {
		const el = textareaRef.current;
		if (el) {
			el.style.height = 'auto';
			el.style.height = Math.min(el.scrollHeight, 100) + 'px';
		}
	}, [input]);

	const handleSend = async () => {
		if (!input.trim()) return;
		setLoading(true);
		dispatch({ type: 'SET_LOADING', isLoading: true });
		const queryObj = { id: uuidv4(), query: input, chartType: null };
		dispatch({ type: 'ADD_QUERY', query: queryObj });
		try {
			const activeTable = state.uploadedTables.length > 0 ? state.uploadedTables[0] : null;
			const res = await sendQuery(input, state.queries.slice(0, 6), state.sessionId, activeTable);
			if (res.success) {
				const dashboard = { ...res, id: uuidv4(), query: input };
				dispatch({ type: 'ADD_DASHBOARD', dashboard });
				dispatch({ type: 'LINK_QUERY_DASHBOARD', queryText: input, dashboard });
			} else {
				dispatch({ type: 'ADD_DASHBOARD', dashboard: { id: uuidv4(), error: res.error, suggestion: res.suggestion, query: input } });
			}
		} catch (e) {
			const errData = e.response?.data;
			dispatch({ type: 'ADD_DASHBOARD', dashboard: { id: uuidv4(), error: errData?.error || e.message, suggestion: errData?.suggestion, blocked: errData?.blocked || false, query: input } });
		}
		setInput('');
		setLoading(false);
		dispatch({ type: 'SET_LOADING', isLoading: false });
	};

	const handleKeyDown = e => {
		if (e.key === 'Enter' && !e.shiftKey) {
			e.preventDefault();
			handleSend();
		}
	};

	const handleVoice = () => {
		alert('Voice input coming soon!');
	};

	return (
		<div className="px-5 pt-3.5 pb-4" style={{ background: '#111111', borderTop: '1px solid rgba(255,255,255,0.07)' }}>
			{loading && (
				<div className="mb-3 max-w-[400px]">
					<LoadingState />
				</div>
			)}

			{/* Input wrapper */}
			<div className="flex items-end gap-2.5 border rounded-[6px] px-3.5 py-2.5 transition-theme" style={{ background: '#161616', borderColor: 'rgba(255,255,255,0.09)' }}
				onFocus={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.25)'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(255,255,255,0.03)'; }}
				onBlur={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.09)'; e.currentTarget.style.boxShadow = 'none'; }}
			>
				<textarea
					ref={textareaRef}
					className="flex-1 bg-transparent border-0 outline-none text-text font-inter text-[18px] resize-none leading-relaxed placeholder:text-[#4a4744]"
					style={{ minHeight: '24px', maxHeight: '120px', fontWeight: 300 }}
					placeholder="Ask anything about your data… e.g. Show revenue by region"
					value={input}
					onChange={e => setInput(e.target.value)}
					onKeyDown={handleKeyDown}
					maxLength={300}
					disabled={loading}
					rows={1}
				/>

				{/* Tool buttons */}
				<div className="flex items-center gap-1.5 shrink-0 pb-0.5">
					<button
						className="w-10 h-10 rounded-[4px] border border-border text-muted hover:border-[rgba(255,255,255,0.25)] hover:text-pearl flex items-center justify-center text-[18px] transition-theme bg-transparent cursor-pointer"
						style={{ color: '#4a4744' }}
						title="Attach file"
					>
						📎
					</button>
					<button
						className="w-10 h-10 rounded-[4px] border border-border text-muted hover:border-[rgba(255,255,255,0.25)] hover:text-pearl flex items-center justify-center text-[18px] transition-theme bg-transparent cursor-pointer"
						style={{ color: '#4a4744' }}
						title="Voice input"
						onClick={handleVoice}
					>
						🎙
					</button>
					<button
						className="w-[42px] h-[42px] rounded-[5px] flex items-center justify-center text-[20px] cursor-pointer border-0 hover:opacity-[0.85] active:scale-[0.93] transition-all disabled:opacity-40"
						style={{ background: '#f7f5f2', color: '#0c0c0c' }}
						onClick={handleSend}
						disabled={loading || !input.trim()}
						title="Send"
					>
						➤
					</button>
				</div>
			</div>

			{/* Footer row */}
			<div className="flex justify-between items-center mt-2 px-1">
				<span className="text-[16px]" style={{ color: '#4a4744', fontWeight: 300 }}>{input.length}/300</span>
				<span className="text-[15px]" style={{ color: 'rgba(74,71,68,0.6)', fontWeight: 300 }}>Powered by ChartMind © 2026</span>
			</div>
		</div>
	);
}
