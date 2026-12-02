import { useContext, useEffect, useRef, useState } from "react";
import UserContext from "../context/UserContext";
import Button from "../component/ui/Button";
import "./SchedulePage.css";
import { buttonExit, sheduleIcon } from "../icons";
import ScheduleCalendar from "../component/schedule/ScheduleCalendar";
import LessonDetails from "../component/schedule/LessonDetails";
import ScheduleProfile from "../component/schedule/ScheduleProfile";
import MobileLessonSheet from "../component/schedule/MobileLessonSheet";
import api from "../services/api";

const TUTORIAL_STORAGE_KEY = "scheduleSwipeTutorialCompleted";

export default function SchedulePage() {
	const { user, logout } = useContext(UserContext);

	const [selectedLesson, setSelectedLesson] = useState(null);
	const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
	const [lessons, setLessons] = useState([]);
	const [now, setNow] = useState(() => new Date());
	const [mobileScreen, setMobileScreen] = useState("home");
	const [tutorialStep, setTutorialStep] = useState(null);

	const touchStart = useRef(null);
	const tutorialTouchStart = useRef(null);

	// Показываем обучение только студентам и преподавателям на мобильных устройствах
	useEffect(() => {
		const isMobile = window.matchMedia("(max-width: 639px)").matches;
		const isAllowedRole = ["student", "teacher"].includes(user?.role);

		if (!isMobile || !isAllowedRole) return;

		const completed = localStorage.getItem(TUTORIAL_STORAGE_KEY);

		if (!completed) {
			setTutorialStep("home");
		}
	}, [user]);

	useEffect(() => {
		const getLessons = async () => {
			try {
				const response = await api.get("/schedule/lessons");
				setLessons(response.data);
			} catch (error) {
				console.error("Ошибка загрузки занятий:", error);
			}
		};

		getLessons();
	}, []);

	useEffect(() => {
		const interval = setInterval(() => {
			setNow(new Date());
		}, 30 * 1000);

		return () => clearInterval(interval);
	}, []);

	const nearestLesson =
		lessons
			.filter((lesson) => {
				const end = new Date(`${lesson.date}T${lesson.end_time}`);
				return end > now;
			})
			.sort((a, b) => {
				const dateA = new Date(`${a.date}T${a.start_time}`);
				const dateB = new Date(`${b.date}T${b.start_time}`);
				return dateA - dateB;
			})[0] || null;

	const handleTouchStart = (event) => {
		const touch = event.touches[0];

		touchStart.current = {
			x: touch.clientX,
			y: touch.clientY,
		};
	};

	const handleTouchEnd = (event) => {
		if (!touchStart.current) return;

		const touch = event.changedTouches[0];

		const deltaX = touch.clientX - touchStart.current.x;
		const deltaY = touch.clientY - touchStart.current.y;

		touchStart.current = null;

		if (Math.abs(deltaX) < 60) return;
		if (Math.abs(deltaX) < Math.abs(deltaY) * 1.2) return;

		if (deltaX < 0 && mobileScreen === "home") {
			setMobileScreen("calendar");
		}

		if (deltaX > 0 && mobileScreen === "calendar") {
			setMobileScreen("home");
		}
	};

	// Обработка свайпов во время обучения
	const handleTutorialTouchStart = (event) => {
		const touch = event.touches[0];

		tutorialTouchStart.current = {
			x: touch.clientX,
			y: touch.clientY,
		};
	};

	const handleTutorialTouchEnd = (event) => {
		if (!tutorialTouchStart.current) return;

		const touch = event.changedTouches[0];

		const deltaX = touch.clientX - tutorialTouchStart.current.x;
		const deltaY = touch.clientY - tutorialTouchStart.current.y;

		tutorialTouchStart.current = null;

		if (Math.abs(deltaX) < 60) return;
		if (Math.abs(deltaX) < Math.abs(deltaY) * 1.2) return;

		// Первый шаг: свайп справа налево
		if (tutorialStep === "home" && deltaX < 0) {
			setMobileScreen("calendar");
			setTutorialStep("calendar");
		}

		// Второй шаг: свайп слева направо
		if (tutorialStep === "calendar" && deltaX > 0) {
			setMobileScreen("home");
			setTutorialStep(null);
			localStorage.setItem(TUTORIAL_STORAGE_KEY, "true");
		}
	};

	const handleMobileLessonSelect = (lesson) => {
		setSelectedLesson(lesson);
		setMobileSheetOpen(true);
	};

	const closeMobileSheet = () => {
		setMobileSheetOpen(false);
	};

	return (
		<>
			<nav className="nav">
				<div className="nav-schedule">
					<img src={sheduleIcon} className="nav-icon" alt="" />
					<h1>Расписание группы</h1>
				</div>

				<Button onClick={logout} className="btn-exit-schedule">
					<img src={buttonExit} className="btn-exit-icon" alt="Выйти" />
				</Button>
			</nav>

			{/* Мобильная версия */}
			<div
				className="mobile-schedule"
				onTouchStart={handleTouchStart}
				onTouchEnd={handleTouchEnd}
			>
				<div
					className={`mobile-schedule-track ${
						mobileScreen === "calendar" ? "show-calendar" : ""
					}`}
				>
					<div className="mobile-schedule-panel">
						<ScheduleProfile lesson={nearestLesson} />
					</div>

					<div className="mobile-schedule-panel mobile-calendar-panel">
						<h2>Расписание</h2>

						<ScheduleCalendar
							readOnly
							onLessonSelect={handleMobileLessonSelect}
						/>
					</div>
				</div>
			</div>

			{/* Мобильная шторка с информацией о занятии */}
			{mobileSheetOpen && (
				<MobileLessonSheet lesson={selectedLesson} onClose={closeMobileSheet} />
			)}

			{/* Десктопная версия — без изменений */}
			<main className="main-schedule">
				<ScheduleProfile lesson={nearestLesson} />

				<div className="schedule-calendar-frofile">
					<h2>Расписание</h2>
					<ScheduleCalendar readOnly onLessonSelect={setSelectedLesson} />
				</div>

				<div className="schedule-details">
					<LessonDetails lesson={selectedLesson} />
				</div>
			</main>

			{/* Обучение свайпам */}
			{tutorialStep && (
				<div
					className="swipe-tutorial-overlay"
					onTouchStart={handleTutorialTouchStart}
					onTouchEnd={handleTutorialTouchEnd}
					onClick={(event) => event.stopPropagation()}
				>
					<div className="swipe-tutorial-card">
						<div className="swipe-tutorial-progress">
							<span
								className={tutorialStep === "home" ? "active" : "completed"}
							/>
							<span className={tutorialStep === "calendar" ? "active" : ""} />
						</div>

						{tutorialStep === "home" ? (
							<>
								<div className="swipe-tutorial-animation swipe-left">
									<span>👆</span>
									<span className="swipe-tutorial-arrow">←</span>
								</div>

								<h2>Свайпните влево</h2>
								<p>Чтобы открыть календарь занятий</p>
								<span className="swipe-tutorial-step">Шаг 1 из 2</span>
							</>
						) : (
							<>
								<div className="swipe-tutorial-animation swipe-right">
									<span className="swipe-tutorial-arrow">→</span>
									<span>👆</span>
								</div>

								<h2>Свайпните вправо</h2>
								<p>Чтобы вернуться на главный экран</p>
								<span className="swipe-tutorial-step">Шаг 2 из 2</span>
							</>
						)}
					</div>
				</div>
			)}
		</>
	);
}
