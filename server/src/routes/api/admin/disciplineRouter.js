
import express from 'express';
import db from '../../../../db/models/index.js';
import { verifyAccessToken } from '../../../middlewares/verifyTokens.js';
import { checkRole } from '../../../middlewares/checkRole.js';

const { Discipline, Lesson } = db;

const router = express.Router();

router.use(verifyAccessToken, checkRole('admin'));

// Получить все дисциплины
router.get('/', async (req, res) => {
  try {
    const disciplines = await Discipline.findAll();

    return res.status(200).json(disciplines);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Ошибка при загрузке дисциплин' });
  }
});

// Создать дисциплину
router.post('/', async (req, res) => {
  try {
    const name = req.body.name?.trim();

    if (!name) {
      return res.status(400).json({ message: 'Название дисциплины обязательно' });
    }

    const existingDiscipline = await Discipline.findOne({ where: { name } });

    if (existingDiscipline) {
      return res.status(409).json({ message: 'Такая дисциплина уже существует' });
    }

    const discipline = await Discipline.create({ name });

    return res.status(201).json({
      message: 'Дисциплина успешно создана',
      discipline,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Ошибка при создании дисциплины' });
  }
});

// Изменить дисциплину
router.patch('/:id', async (req, res) => {
  try {
    const discipline = await Discipline.findByPk(req.params.id);

    if (!discipline) {
      return res.status(404).json({ message: 'Дисциплина не найдена' });
    }

    const name = req.body.name?.trim();

    if (!name) {
      return res.status(400).json({ message: 'Название дисциплины обязательно' });
    }

    const existingDiscipline = await Discipline.findOne({ where: { name } });

    if (existingDiscipline && existingDiscipline.id !== discipline.id) {
      return res.status(409).json({ message: 'Такая дисциплина уже существует' });
    }

    await discipline.update({ name });

    return res.status(200).json({
      message: 'Дисциплина успешно изменена',
      discipline,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Ошибка при изменении дисциплины' });
  }
});

// Удалить дисциплину
router.delete('/:id', async (req, res) => {
  try {
    const discipline = await Discipline.findByPk(req.params.id);

    if (!discipline) {
      return res.status(404).json({ message: 'Дисциплина не найдена' });
    }

    const lessonsCount = await Lesson.count({
      where: { discipline_id: discipline.id },
    });

    if (lessonsCount) {
      return res.status(409).json({
        message: 'Нельзя удалить дисциплину, которая используется в расписании',
      });
    }

    await discipline.destroy();

    return res.status(200).json({ message: 'Дисциплина успешно удалена' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Ошибка при удалении дисциплины' });
  }
});

export default router;
