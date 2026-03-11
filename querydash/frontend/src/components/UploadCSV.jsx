import React, { useRef, useState } from 'react';
import { uploadCSV } from '../api/client.js';

export default function UploadCSV({ dispatch }) {
	const [uploading, setUploading] = useState(false);
	const [success, setSuccess] = useState(null);
	const [dragOver, setDragOver] = useState(false);
	const inputRef = useRef();

	const handleFile = async (file) => {
		setUploading(true);
		setSuccess(null);
		try {
			const res = await uploadCSV(file);
			if (res.success) {
				setSuccess({ table: res.table, columns: res.columns, rowCount: res.rowCount });
				dispatch({ type: 'ADD_UPLOADED_TABLE', table: res.table });
			} else {
				setSuccess({ error: res.error });
			}
		} catch (e) {
			const msg = e.response?.data?.error || e.message;
			setSuccess({ error: msg });
		}
		setUploading(false);
	};

	return (
		<div className="p-4">
			<div className="text-[10.5px] uppercase tracking-[2.5px] mb-2.5 font-medium" style={{ color: '#4a4744' }}>Upload Dataset</div>
			<div
			className={`rounded-[6px] p-3.5 text-center cursor-pointer transition-theme ${
				uploading ? 'opacity-50 pointer-events-none' : ''
			} ${dragOver ? '' : ''}`}
			style={{
				border: '1px dashed rgba(255,255,255,0.1)',
				background: dragOver ? 'rgba(255,255,255,0.02)' : 'transparent',
				}}
				onClick={() => inputRef.current.click()}
				onDrop={e => {
					e.preventDefault();
					setDragOver(false);
					if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
				}}
				onDragOver={e => { e.preventDefault(); setDragOver(true); }}
				onDragLeave={() => setDragOver(false)}
				onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.28)'; e.currentTarget.style.background = 'rgba(255,255,255,0.02)'; }}
				onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; e.currentTarget.style.background = 'transparent'; }}
			>
				<div className="text-[28px] mb-1" style={{ filter: 'grayscale(1)' }}>📁</div>
				<div className="text-[17px]">
					<span style={{ color: '#f7f5f2', fontWeight: 400 }}>Click to upload</span>
					<span style={{ color: '#9a9590', fontWeight: 300 }}> or drag & drop</span>
				</div>
				<div className="text-[15px] mt-0.5" style={{ color: '#9a9590', fontWeight: 300 }}>CSV, XLSX, JSON supported</div>
				<input
					type="file"
					accept=".csv"
					ref={inputRef}
					className="hidden"
					onChange={e => e.target.files[0] && handleFile(e.target.files[0])}
				/>
			</div>
			{success && (
				<div className="mt-2 text-[12.5px]">
					{success.error ? (
						<span className="text-red-400">{success.error}</span>
					) : (
						<span className="text-green">Table <b>{success.table}</b> ({success.rowCount} rows) added!</span>
					)}
				</div>
			)}
		</div>
	);
}
