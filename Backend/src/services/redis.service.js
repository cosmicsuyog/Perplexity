import { createClient } from 'redis';

const redis = createClient({
    socket: {
        host: process.env.REDIS_HOST || '127.0.0.1',
        port: process.env.REDIS_PORT || 6379,
    },
    password: process.env.REDIS_PASSWORD,
});

redis.on('error', (err) => console.log('Redis Client Error', err));

redis.connect().catch(console.error);

export default redis;
