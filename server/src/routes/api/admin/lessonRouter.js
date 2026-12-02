import express from 'express';
import db from '../../../../db/models/index.js';
import { verifyAccessToken } from '../../../middlewares/verifyTokens.js';
import { checkRole } from '../../../middlewares/checkRole.js';

const { Lesson, Group, Teacher, Discipline, Sequelize } = db;
const { Op } = Sequelize;

const router = express.Router();

router.use(verifyAccessToken, checkRole('admin'));

// Получить все занятия
router.get('/', async (req, res) => {
  try {
    const lessons = await Lesson.findAll({
      include: [
        { model: Group, as: 'group' },
        { model: Teacher, as: 'teacher' },
        { model: Discipline, as: 'discipline' },
      ],
      order: [
        ['date', 'ASC'],
        ['start_time', 'ASC'],
      ],
    });

    return res.status(200).json(lessons);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Ошибка при загрузке занятий' });
  }
});

// Создать занятие
router.post('/', async (req, res) => {
  try {
    const {
      date,
      start_time,
      end_time,
      discipline_id,
      teacher_id,
      group_id,
      topic,
      join_url,
      recording_url,
    } = req.body;

    if (!date || !start_time || !end_time || !discipline_id || !teacher_id || !group_id) {
      return res.status(400).json({
        message: 'Заполните дату, время, дисциплину, преподавателя и группу',
      });
    }

    if (start_time >= end_time) {
      return res.status(400).json({
        message: 'Время окончания должно быть позже времени начала',
      });
    }

    const [group, teacher, discipline] = await Promise.all([
      Group.findByPk(group_id),
      Teacher.findByPk(teacher_id),
      Discipline.findByPk(discipline_id),
    ]);

    if (!group || !teacher || !discipline) {
      return res.status(404).json({
        message: 'Группа, преподаватель или дисциплина не найдены',
      });
    }

    const conflict = await Lesson.findOne({
      where: {
        date,
        [Op.and]: [{ start_time: { [Op.lt]: end_time } }, { end_time: { [Op.gt]: start_time } }],
        [Op.or]: [{ teacher_id }, { group_id }],
      },
    });

    if (conflict) {
      return res.status(409).json({
        message: 'Преподаватель или группа уже заняты в это время',
      });
    }

    const lesson = await Lesson.create({
      date,
      start_time,
      end_time,
      discipline_id,
      teacher_id,
      group_id,
      created_by: res.locals.user.id,
      topic: topic?.trim() || null,
      join_url: join_url?.trim() || null,
      recording_url: recording_url?.trim() || null,
    });

    return res.status(201).json({
      message: 'Занятие успешно создано',
      lesson,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Ошибка при создании занятия' });
  }
});

// Изменить занятие
router.patch('/:id', async (req, res) => {
  try {
    const lesson = await Lesson.findByPk(req.params.id);

    if (!lesson) {
      return res.status(404).json({ message: 'Занятие не найдено' });
    }

    const {
      date,
      start_time,
      end_time,
      discipline_id,
      teacher_id,
      group_id,
      topic,
      join_url,
      recording_url,
    } = req.body;

    const updates = {
      date: date ?? lesson.date,
      start_time: start_time ?? lesson.start_time,
      end_time: end_time ?? lesson.end_time,
      discipline_id: discipline_id ?? lesson.discipline_id,
      teacher_id: teacher_id ?? lesson.teacher_id,
      group_id: group_id ?? lesson.group_id,
    };

    if (updates.start_time >= updates.end_time) {
      return res.status(400).json({
        message: 'Время окончания должно быть позже времени начала',
      });
    }

    const [group, teacher, discipline] = await Promise.all([
      Group.findByPk(updates.group_id),
      Teacher.findByPk(updates.teacher_id),
      Discipline.findByPk(updates.discipline_id),
    ]);

    if (!group || !teacher || !discipline) {
      return res.status(404).json({
        message: 'Группа, преподаватель или дисциплина не найдены',
      });
    }

    const conflict = await Lesson.findOne({
      where: {
        id: { [Op.ne]: lesson.id },
        date: updates.date,
        [Op.and]: [
          { start_time: { [Op.lt]: updates.end_time } },
          { end_time: { [Op.gt]: updates.start_time } },
        ],
        [Op.or]: [{ teacher_id: updates.teacher_id }, { group_id: updates.group_id }],
      },
    });

    if (conflict) {
      return res.status(409).json({
        message: 'Преподаватель или группа уже заняты в это время',
      });
    }

    if (topic !== undefined) updates.topic = topic?.trim() || null;
    if (join_url !== undefined) updates.join_url = join_url?.trim() || null;
    if (recording_url !== undefined) {
      updates.recording_url = recording_url?.trim() || null;
    }

    await lesson.update(updates);

    return res.status(200).json({
      message: 'Занятие успешно изменено',
      lesson,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Ошибка при изменении занятия' });
  }
});

// Удалить занятие
router.delete('/:id', async (req, res) => {
  try {
    const lesson = await Lesson.findByPk(req.params.id);

    if (!lesson) {
      return res.status(404).json({ message: 'Занятие не найдено' });
    }

    await lesson.destroy();

    return res.status(200).json({
      message: 'Занятие успешно удалено',
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Ошибка при удалении занятия' });
  }
});

export default router;
