import { useCallback, useContext, useEffect, useState } from "react";
import "./AdminPage.css";
import UserContext from "../context/UserContext";
import Button from "../component/ui/Button";
import useApi from "../hooks/useApi";
import Modal from "../component/ui/Modal";
import ModalContent from "../component/ui/ModalContent";
import AdminCollapse from "../component/admin/AdminCollapse";
import ScheduleCalendar from "../component/schedule/ScheduleCalendar";


export default function AdminPage() {
	const { user, logout } = useContext(UserContext);
	const { execute, loading, data, error } = useApi();

	const [modalType, setModalType] = useState(null);
	const [selectedGroup, setSelectedGroup] = useState(null);
	const [editingItem, setEditingItem] = useState(null);
	const [deleteItem, setDeleteItem] = useState(null);

	const urls = {
		group: "/admin/groups",
		teacher: "/admin/teachers",
		student: "/admin/students",
		discipline: "/admin/disciplines",
	};

	const getData = useCallback(async () => {
		await execute({
			method: "GET",
			url: "/admin/dashboard",
		});
	}, [execute]);

	useEffect(() => {
		getData();
	}, [getData]);

	const closeModal = () => {
		setModalType(null);
		setEditingItem(null);
		setSelectedGroup(null);
	};

	const handleEdit = (type, item) => {
		setEditingItem(item);
		setModalType(type);

		if (type === "student") {
			setSelectedGroup(item.group || { id: item.group_id });
		}
	};

	const handleSave = async (event) => {
		event.preventDefault();

		const formData = new FormData(event.currentTarget);
		const values = Object.fromEntries(formData.entries());

		// При редактировании пустой пароль не отправляем
		if (editingItem && !values.password?.trim()) {
			delete values.password;
		}

		const isEditing = editingItem !== null;

		const res = await execute({
			method: isEditing ? "PATCH" : "POST",
			url: isEditing ? `${urls[modalType]}/${editingItem.id}` : urls[modalType],
			data: values,
		});

		if (res !== null) {
			closeModal();
			await getData();
		}
	};

	const handleDelete = (type, item) => {
		setDeleteItem({ type, item });
	};

	const confirmDelete = async (event) => {
		event.preventDefault();

		if (!deleteItem) return;

		const { type, item } = deleteItem;

		const res = await execute({
			method: "DELETE",
			url: `${urls[type]}/${item.id}`,
		});

		if (res !== null) {
			setDeleteItem(null);
			await getData();
		}
	};

	return (
		<main>
			<h2>Панель администратора</h2>

			<div className="admin-page-header">
				<span style={{fontSize: '30px'}}>{user?.full_name}</span>
				<Button onClick={logout} className="btn-exit">Выйти</Button>
			</div>

			{loading && <p>Загрузка...</p>}
			{error && <p>{error}</p>}

			<AdminCollapse
				data={data}
				setModalType={setModalType}
				setSelectedGroup={setSelectedGroup}
				onEdit={handleEdit}
				onDelete={handleDelete}
			/>

			<ScheduleCalendar/>

			{modalType && (
				<Modal
					title={
						editingItem
							? "Изменить запись"
							: modalType === "group"
								? "Добавить группу"
								: modalType === "student"
									? `Добавить студента в группу ${selectedGroup?.name || ""}`
									: modalType === "teacher"
										? "Добавить преподавателя"
										: "Добавить дисциплину"
					}
					onClose={closeModal}
					onSubmit={handleSave}
					loading={loading}
					submitText={editingItem ? "Сохранить" : "Добавить"}
				>
					<ModalContent
						modalType={modalType}
						selectedGroup={selectedGroup}
						initialData={editingItem}
					/>
				</Modal>
			)}

			{deleteItem && (
				<Modal
					title="Подтверждение удаления"
					onClose={() => setDeleteItem(null)}
					onSubmit={confirmDelete}
					loading={loading}
					submitText="Удалить"
				>
					<p>Вы действительно хотите удалить эту запись?</p>
				</Modal>
			)}
		</main>
	);
}
