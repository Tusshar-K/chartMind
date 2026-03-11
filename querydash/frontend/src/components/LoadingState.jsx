import React, { useEffect, useState } from 'react';

const steps = [
	'Analyzing query...',
	'Generating SQL...',
	'Fetching data...',
	'Rendering chart...'
];

export default function LoadingState() {
	const [step, setStep] = useState(0);
	useEffect(() => {
		const interval = setInterval(() => setStep(s => (s + 1) % steps.length), 800);
		return () => clearInterval(interval);
	}, []);
	return (
		<div className="flex items-center gap-2 py-1">
			<div className="w-[24px] h-[24px] rounded-full border-2 border-pearl border-t-transparent animate-spin" />
			<span className="text-pearl text-[17px] font-medium">{steps[step]}</span>
		</div>
	);
}
