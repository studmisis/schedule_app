import { useCallback, useContext, useEffect, useRef, useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import ruLocale from "@fullcalendar/core/locales/ru";

import UserContext from "../../context/UserContext";
import api from "../../services/api";
import LessonModal from "./LessonModal";
import "./ScheduleCalendar.css";

export default function ScheduleCalendar({ readOnly = false, onLessonSelect }) {
	const calendarRef = useRef(null);
	const { user } = useContext(UserContext);

	const [currentView, setCurrentView] = useState("dayGridMonth");
	const [lessons, setLessons] = useState([]);
	const [selectedDate, setSelectedDate] = useState(null);
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [selectedLesson, setSelectedLesson] = useState(null);

	const [selectedTeacher, setSelectedTeacher] = useState("");
	const [selectedDiscipline, setSelectedDiscipline] = useState("");
	const [selectedGroup, setSelectedGroup] = useState("");

	const getLessons = useCallback(async () => {
		try {
			const url = readOnly ? "/schedule/lessons" : "/admin/lessons";
			const response = await api.get(url);
			setLessons(response.data);
		} catch (error) {
			console.error("Ошибка загрузки занятий:", error);
		}
	}, [readOnly]);

	useEffect(() => {
		getLessons();
	}, [getLessons]);

	const changeView = (view) => {
		calendarRef.current.getApi().changeView(view);
		setCurrentView(view);
	};

	const handleDateClick = (info) => {
		if (readOnly) return;

		setSelectedDate(info.dateStr.slice(0, 10));
		setSelectedLesson(null);
		setIsModalOpen(true);
	};

	const handleEventClick = (info) => {
		const lesson = info.event.extendedProps.lesson;

		if (readOnly) {
			onLessonSelect?.(lesson);
			return;
		}

		setSelectedLesson(lesson);
		setSelectedDate(null);
		setIsModalOpen(true);
	};

	const closeModal = () => {
		setIsModalOpen(false);
		setSelectedDate(null);
		setSelectedLesson(null);
	};

	const resetFilters = () => {
		setSelectedTeacher("");
		setSelectedDiscipline("");
		setSelectedGroup("");
	};

	const hasActiveFilters =
		selectedTeacher !== "" || selectedDiscipline !== "" || selectedGroup !== "";

	const teachers = [
		...new Map(
			lessons
				.filter((lesson) => lesson.teacher)
				.map((lesson) => [String(lesson.teacher.id), lesson.teacher]),
		).values(),
	];

	const disciplines = [
		...new Map(
			lessons
				.filter((lesson) => lesson.discipline)
				.map((lesson) => [String(lesson.discipline.id), lesson.discipline]),
		).values(),
	];

	const groups = [
		...new Map(
			lessons
				.filter((lesson) => lesson.group)
				.map((lesson) => [String(lesson.group.id), lesson.group]),
		).values(),
	];

	const filteredLessons = lessons.filter((lesson) => {
		const teacherId = String(lesson.teacher?.id || lesson.teacher_id || "");
		const disciplineId = String(
			lesson.discipline?.id || lesson.discipline_id || "",
		);
		const groupId = String(lesson.group?.id || lesson.group_id || "");

		if (selectedTeacher && teacherId !== selectedTeacher) return false;
		if (selectedDiscipline && disciplineId !== selectedDiscipline) return false;
		if (selectedGroup && groupId !== selectedGroup) return false;

		return true;
	});

	const events = filteredLessons.map((lesson) => ({
		id: String(lesson.id),
		title: lesson.discipline?.name || "Занятие",
		start: `${lesson.date}T${lesson.start_time}`,
		end: `${lesson.date}T${lesson.end_time}`,
		backgroundColor: "#dcefeb",
		borderColor: "#dcefeb",
		textColor: "#176b60",
		extendedProps: {
			teacher: lesson.teacher?.full_name,
			group: lesson.group?.name,
			topic: lesson.topic,
			join_url: lesson.join_url,
			recording_url: lesson.recording_url,
			lesson,
		},
	}));

	const role = user?.role;

	return (
		<div className="schedule-calendar">
			{["student", "teacher", "admin"].includes(role) && (
				<div className="calendar-filters">
					{(role === "student" || role === "admin") && (
						<select
							value={selectedTeacher}
							onChange={(e) => setSelectedTeacher(e.target.value)}
						>
							<option value="">Все преподаватели</option>
							{teachers.map((teacher) => (
								<option key={teacher.id} value={String(teacher.id)}>
									{teacher.full_name}
								</option>
							))}
						</select>
					)}

					<select
						value={selectedDiscipline}
						onChange={(e) => setSelectedDiscipline(e.target.value)}
					>
						<option value="">Все дисциплины</option>
						{disciplines.map((discipline) => (
							<option key={discipline.id} value={String(discipline.id)}>
								{discipline.name}
							</option>
						))}
					</select>

					{(role === "teacher" || role === "admin") && (
						<select
							value={selectedGroup}
							onChange={(e) => setSelectedGroup(e.target.value)}
						>
							<option value="">Все группы</option>
							{groups.map((group) => (
								<option key={group.id} value={String(group.id)}>
									{group.name}
								</option>
							))}
						</select>
					)}

					<button
						type="button"
						className="calendar-reset-button"
						onClick={resetFilters}
						disabled={!hasActiveFilters}
					>
						Сбросить фильтры
					</button>
				</div>
			)}

			<div className="calendar-toolbar">
				<button
					className={currentView === "dayGridMonth" ? "active" : ""}
					onClick={() => changeView("dayGridMonth")}
				>
					Месяц
				</button>

				<button
					className={currentView === "timeGridWeek" ? "active" : ""}
					onClick={() => changeView("timeGridWeek")}
				>
					Неделя
				</button>
			</div>

			<FullCalendar
				ref={calendarRef}
				eventDisplay="block"
				plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
				initialView="dayGridMonth"
				locale={ruLocale}
				firstDay={1}
				headerToolbar={{
					left: "prev,next today",
					center: "title",
					right: "",
				}}
				height={currentView === "timeGridWeek" ? 770 : "auto"}
				expandRows={false}
				slotMinTime="08:00:00"
				slotMaxTime="23:00:00"
				scrollTime="08:00:00"
				events={events}
				dateClick={handleDateClick}
				eventTimeFormat={{
					hour: "2-digit",
					minute: "2-digit",
					hour12: false,
				}}
				eventClick={handleEventClick}
			/>

			{!readOnly && isModalOpen && (
				<LessonModal
					date={selectedDate}
					lesson={selectedLesson}
					onClose={closeModal}
					onSaved={getLessons}
				/>
			)}
		</div>
	);
}
