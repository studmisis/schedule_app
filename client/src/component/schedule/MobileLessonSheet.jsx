import { useEffect, useRef, useState } from "react";
import Button from "../ui/Button";
import LessonDetails from "./LessonDetails";
import "./MobileLessonSheet.css";

export default function MobileLessonSheet({ lesson, onClose }) {
	const startY = useRef(0);
	const lastY = useRef(0);
	const startTime = useRef(0);
	const isDragging = useRef(false);

	const [dragY, setDragY] = useState(0);
	const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
	const previousOverflow = document.body.style.overflow;
	const previousTouchAction = document.body.style.touchAction;

	document.body.style.overflow = "hidden";
	document.body.style.touchAction = "none";

	return () => {
		document.body.style.overflow = previousOverflow;
		document.body.style.touchAction = previousTouchAction;
	};
}, []);

	if (!lesson) return null;

	const handlePointerDown = (event) => {
		if (event.button !== undefined && event.button !== 0) return;

		startY.current = event.clientY;
		lastY.current = event.clientY;
		startTime.current = Date.now();
		isDragging.current = true;

		setIsAnimating(false);
		event.currentTarget.setPointerCapture(event.pointerId);
	};

	const handlePointerMove = (event) => {
		if (!isDragging.current) return;

		const delta = Math.max(0, event.clientY - startY.current);

		lastY.current = event.clientY;
		setDragY(delta);
	};

	const handlePointerUp = () => {
		if (!isDragging.current) return;

		isDragging.current = false;

		const distance = Math.max(0, lastY.current - startY.current);
		const duration = Date.now() - startTime.current;
		const velocity = duration > 0 ? distance / duration : 0;

		if (distance > 120 || (distance > 40 && velocity > 0.6)) {
			setIsAnimating(true);
			setDragY(window.innerHeight);

			setTimeout(() => {
				onClose();
			}, 220);
		} else {
			setIsAnimating(true);
			setDragY(0);

			setTimeout(() => {
				setIsAnimating(false);
			}, 220);
		}
	};

	return (
		<div className="mobile-sheet-overlay" onClick={onClose}>
			<div
				className={`mobile-lesson-sheet ${isAnimating ? "sheet-animating" : ""}`}
				role="dialog"
				aria-modal="true"
				aria-label="Информация о занятии"
				style={{
					transform: `translateY(${dragY}px)`,
				}}
				onClick={(event) => event.stopPropagation()}
			>
				<div
					className="mobile-sheet-drag-area"
					onPointerDown={handlePointerDown}
					onPointerMove={handlePointerMove}
					onPointerUp={handlePointerUp}
					onPointerCancel={handlePointerUp}
				>
					<div className="mobile-sheet-handle" />
					<span className="mobile-sheet-heading">Информация о занятии</span>
				</div>

				<div className="mobile-sheet-content">
					<LessonDetails lesson={lesson} />
				</div>

				<div className="mobile-sheet-footer">
					<Button className="mobile-sheet-close" onClick={onClose}>
						Закрыть
					</Button>
				</div>
			</div>
		</div>
	);
}
