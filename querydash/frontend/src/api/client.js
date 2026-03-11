import axios from 'axios';

const api = axios.create({
	baseURL: 'http://localhost:4143/api',
	maxContentLength: Infinity,
	maxBodyLength: Infinity,
});

export async function sendQuery(query, conversationHistory, sessionId, activeTable) {
	const res = await api.post('/query', {
		query,
		conversationHistory,
		sessionId,
		activeTable
	});
	return res.data;
}

export async function uploadCSV(file) {
	const formData = new FormData();
	formData.append('file', file);
	const res = await api.post('/upload-csv', formData, {
		headers: { 'Content-Type': 'multipart/form-data' }
	});
	return res.data;
}

export async function getTables() {
	const res = await api.get('/tables');
	return res.data;
}

export async function getAutoViz(table) {
	const params = table ? { table } : {};
	const res = await api.get('/auto-viz', { params });
	return res.data;
}
