import { useContext, useEffect, useState } from "react";
import "./LessonDetails.css";
import { book, camera, connect, man, people, time } from "../../icons";
import UserContext from "../../context/UserContext";
import Button from "../ui/Button";

export default function LessonDetails({ lesson }) {
	const { user } = useContext(UserContext);

	const isTeacher = user?.role === "teacher";

	const [now, setNow] = useState(() => new Date());

	useEffect(() => {
		const interval = setInterval(() => {
			setNow(new Date());
		}, 30 * 1000);

		return () => clearInterval(interval);
	}, []);

	if (!lesson) {
		return (
			<div className="lesson-details lesson-details-empty">
				<div className="lesson-details-empty-icon">📅</div>
				<h3>Выберите занятие</h3>
				<p>
					Нажмите на занятие в календаре, чтобы посмотреть подробную информацию
				</p>
			</div>
		);
	}

	const start = new Date(`${lesson.date}T${lesson.start_time}`);
	const end = new Date(`${lesson.date}T${lesson.end_time}`);

	const isPast = now > end;

	const canJoin =
		now >= new Date(start.getTime() - 10 * 60 * 1000) && now <= end;

	const formattedDate = start
		.toLocaleDateString("ru-RU", {
			weekday: "long",
			day: "numeric",
			month: "long",
		})
		.toUpperCase();

	return (
		<div className="lesson-details">
			<div className="lesson-details-date">{formattedDate}</div>

			<h2 className="lesson-details-title">
				{lesson.discipline?.name || "Занятие"}
			</h2>

			<div className="lesson-details-time">
				<img className="lesson-details-icon" src={time} alt="" />
				<span>
					{lesson.start_time.slice(0, 5)}–{lesson.end_time.slice(0, 5)}
				</span>
			</div>

			{isTeacher && (
				<div className="lesson-details-section">
					<div className="lesson-details-label">
					<img className="lesson-details-icon" src={people} alt="" />
						Группа
					</div>
					<p>{lesson.group?.name || "Группа не указана"}</p>
				</div>
			)}

			<div className="lesson-details-section">
				<div className="lesson-details-label">
					<img className="lesson-details-icon" src={man} alt="" />
					Преподаватель
				</div>
				<p>{lesson.teacher?.full_name || "Не указан"}</p>
			</div>

			<div className="lesson-details-section">
				<div className="lesson-details-label">
					<img className="lesson-details-icon" src={book} alt="" />
					Тема занятия
				</div>
				<p>{lesson.topic || "Тема не указана"}</p>
			</div>

			{!isPast && (
				<Button
					className="lesson-action-button"
					disabled={!canJoin || !lesson.join_url}
					onClick={() => {
						if (canJoin && lesson.join_url) {
							window.open(lesson.join_url, "_blank", "noopener,noreferrer");
						}
					}}
				>
					<img className="lesson-details-icon" src={connect} alt="" />
					Подключиться
				</Button>
			)}

			<div className="lesson-details-recording">
				<div className="lesson-details-recording-title">
					<img
						className="lesson-details-icon lesson-details-icon-camera"
						src={camera}
						alt=""
					/>
					Запись занятия
				</div>

				{isPast && lesson.recording_url ? (
					<Button
						className="lesson-action-button"
						onClick={() =>
							window.open(lesson.recording_url, "_blank", "noopener,noreferrer")
						}
					>
						Посмотреть запись
					</Button>
				) : isPast ? (
					<p>Запись занятия пока недоступна</p>
				) : (
					<p>Ссылка будет доступна после того, как занятие завершится</p>
				)}
			</div>
		</div>
	);
}
