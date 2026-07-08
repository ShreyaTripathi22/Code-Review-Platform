import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import helmet from 'helmet';
import webhookRouter from './routes/webhook.js';

const app = express();
app.use(cors());
app.use(helmet());
app.use('/', webhookRouter);
app.use(express.json());


app.get('/health', (req,res)=>{
    res.json({status: 'ok',service: 'gateway'});
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, ()=> console.log(`Gateway service running on port ${PORT}`));