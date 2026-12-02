import express from 'express';
import db from '../../../../db/models/index.js';
import { verifyAccessToken } from '../../../middlewares/verifyTokens.js';
import { checkRole } from '../../../middlewares/checkRole.js';

const { Group, Student, Lesson } = db;

const router = express.Router();

router.use(verifyAccessToken, checkRole('admin'));

// Получить все группы
router.get('/', async (req, res) => {
  try {
    const groups = await Group.findAll();

    return res.status(200).json(groups);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Ошибка при загрузке групп' });
  }
});

// Создать группу
router.post('/', async (req, res) => {
  try {
    const name = req.body.groupName?.trim();

    if (!name) {
      return res.status(400).json({ message: 'Название группы обязательно' });
    }

    const existingGroup = await Group.findOne({ where: { name } });

    if (existingGroup) {
      return res.status(409).json({ message: 'Такая группа уже существует' });
    }

    const group = await Group.create({ name });

    return res.status(201).json({
      message: 'Группа успешно создана',
      group,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Ошибка при создании группы' });
  }
});

// Изменить группу
router.patch('/:id', async (req, res) => {
  try {
    const group = await Group.findByPk(req.params.id);

    if (!group) {
      return res.status(404).json({ message: 'Группа не найдена' });
    }

    const name = req.body.name?.trim();

    if (!name) {
      return res.status(400).json({ message: 'Название группы обязательно' });
    }

    const existingGroup = await Group.findOne({ where: { name } });

    if (existingGroup && existingGroup.id !== group.id) {
      return res.status(409).json({ message: 'Такая группа уже существует' });
    }

    await group.update({ name });

    return res.status(200).json({
      message: 'Группа успешно изменена',
      group,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Ошибка при изменении группы' });
  }
});

// Удалить группу
router.delete('/:id', async (req, res) => {
  try {
    const group = await Group.findByPk(req.params.id);

    if (!group) {
      return res.status(404).json({ message: 'Группа не найдена' });
    }

    const studentsCount = await Student.count({
      where: { group_id: group.id },
    });

    const lessonsCount = await Lesson.count({
      where: { group_id: group.id },
    });

    if (studentsCount || lessonsCount) {
      return res.status(409).json({
        message: 'Нельзя удалить группу, в которой есть студенты или занятия',
      });
    }

    await group.destroy();

    return res.status(200).json({ message: 'Группа успешно удалена' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Ошибка при удалении группы' });
  }
});

export default router;
