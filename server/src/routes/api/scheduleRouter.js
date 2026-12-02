import express from 'express';
import db from '../../../db/models/index.js';
import { verifyAccessToken } from '../../middlewares/verifyTokens.js';

const { Lesson, Group, Teacher, Discipline, Student } = db;

const router = express.Router();

router.use(verifyAccessToken);

// Получить расписание студента или преподавателя
router.get('/lessons', async (req, res) => {
  try {
    const user = res.locals.user;

    let where = {};

    if (user.role === 'student') {
      const student = await Student.findOne({
        where: { user_id: user.id },
      });

      if (!student) {
        return res.status(404).json({
          message: 'Профиль студента не найден',
        });
      }

      where.group_id = student.group_id;
    } else if (user.role === 'teacher') {
      const teacher = await Teacher.findOne({
        where: { user_id: user.id },
      });

      if (!teacher) {
        return res.status(404).json({
          message: 'Профиль преподавателя не найден',
        });
      }

      where.teacher_id = teacher.id;
    } else {
      return res.status(403).json({
        message: 'Нет доступа к расписанию',
      });
    }

    const lessons = await Lesson.findAll({
      where,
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

    return res.status(500).json({
      message: 'Ошибка при загрузке расписания',
    });
  }
});

export default router;
