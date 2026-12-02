import express from 'express';

import dashboardRouter from './admin/dashboardRouter.js';
import groupRouter from './admin/groupRouter.js';
import teacherRouter from './admin/teacherRouter.js';
import studentRouter from './admin/studentRouter.js';
import disciplineRouter from './admin/disciplineRouter.js';
import lessonRouter from './admin/lessonRouter.js';

const router = express.Router();

router.use('/dashboard', dashboardRouter);
router.use('/groups', groupRouter);
router.use('/teachers', teacherRouter);
router.use('/students', studentRouter);
router.use('/disciplines', disciplineRouter);
router.use('/lessons', lessonRouter);

export default router;
