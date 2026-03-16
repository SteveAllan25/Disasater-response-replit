import { Router, type IRouter } from "express";
import healthRouter from "./health";
import predictRouter from "./predict";
import reportsRouter from "./reports";
import alertsRouter from "./alerts";
import evacuationRoutesRouter from "./evacuation-routes";
import weatherRouter from "./weather";
import dashboardRouter from "./dashboard";
import highRiskZonesRouter from "./high-risk-zones";

const router: IRouter = Router();

router.use(healthRouter);
router.use(predictRouter);
router.use(reportsRouter);
router.use(alertsRouter);
router.use(evacuationRoutesRouter);
router.use(weatherRouter);
router.use(dashboardRouter);
router.use(highRiskZonesRouter);

export default router;
