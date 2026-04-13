import { Injectable, Logger, Inject, OnModuleDestroy } from '@nestjs/common';
import { RedisClientType } from 'redis';

@Injectable()
export class RedisService implements OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);

  constructor(@Inject('REDIS_CLIENT') private readonly client: RedisClientType) {}

  async onModuleDestroy() {
    await this.client.quit();
  }

  /**
   * Получить значение
   */
  async get(key: string): Promise<string | null> {
    return this.client.get(key);
  }

  /**
   * Установить значение
   */
  async set(key: string, value: string, ttl?: number): Promise<void> {
    if (ttl) {
      await this.client.setEx(key, ttl, value);
    } else {
      await this.client.set(key, value);
    }
  }

  /**
   * Удалить ключ
   */
  async del(key: string): Promise<void> {
    await this.client.del(key);
  }

  /**
   * Проверка существования ключа
   */
  async exists(key: string): Promise<boolean> {
    const result = await this.client.exists(key);
    return result === 1;
  }

  /**
   * Установить TTL
   */
  async expire(key: string, seconds: number): Promise<boolean> {
    const result = await this.client.expire(key, seconds);
    return result === 1;
  }

  /**
   * Инкремент
   */
  async incr(key: string): Promise<number> {
    return this.client.incr(key);
  }

  /**
   * Декремент
   */
  async decr(key: string): Promise<number> {
    return this.client.decr(key);
  }

  /**
   * Хэш: установить поле
   */
  async hSet(key: string, field: string, value: string): Promise<number> {
    return this.client.hSet(key, field, value);
  }

  /**
   * Хэш: получить поле
   */
  async hGet(key: string, field: string): Promise<string | null> {
    return this.client.hGet(key, field);
  }

  /**
   * Хэш: получить все поля
   */
  async hGetAll(key: string): Promise<Record<string, string>> {
    return this.client.hGetAll(key);
  }

  /**
   * Хэш: удалить поле
   */
  async hDel(key: string, field: string): Promise<number> {
    return this.client.hDel(key, field);
  }

  /**
   * Список: добавить в конец
   */
  async rPush(key: string, value: string): Promise<number> {
    return this.client.rPush(key, value);
  }

  /**
   * Список: добавить в начало
   */
  async lPush(key: string, value: string): Promise<number> {
    return this.client.lPush(key, value);
  }

  /**
   * Список: получить диапазон
   */
  async lRange(key: string, start: number, stop: number): Promise<string[]> {
    return this.client.lRange(key, start, stop);
  }

  /**
   * Список: длина
   */
  async lLen(key: string): Promise<number> {
    return this.client.lLen(key);
  }

  /**
   * Set: добавить элемент
   */
  async sAdd(key: string, member: string): Promise<number> {
    return this.client.sAdd(key, member);
  }

  /**
   * Set: проверить членство
   */
  async sIsMember(key: string, member: string): Promise<boolean> {
    return this.client.sIsMember(key, member);
  }

  /**
   * Set: получить все элементы
   */
  async sMembers(key: string): Promise<string[]> {
    return this.client.sMembers(key);
  }

  /**
   * Set: удалить элемент
   */
  async sRem(key: string, member: string): Promise<number> {
    return this.client.sRem(key, member);
  }

  /**
   * Sorted Set: добавить элемент с.score
   */
  async zAdd(key: string, score: number, member: string): Promise<number> {
    return this.client.zAdd(key, { score, value: member });
  }

  /**
   * Sorted Set: получить диапазон по рангу
   */
  async zRange(key: string, start: number, stop: number): Promise<string[]> {
    return this.client.zRange(key, start, stop);
  }

  /**
   * Sorted Set: получить диапазон по score (убывание)
   */
  async zRevRangeByScore(key: string, max: number, min: number, limit?: number): Promise<string[]> {
    return this.client.zRangeByScore(key, { min, max }, { REV: true, COUNT: limit });
  }

  /**
   * Блокировка (distributed lock)
   */
  async acquireLock(lockKey: string, ttlSeconds: number = 30): Promise<boolean> {
    const result = await this.client.set(lockKey, '1', { EX: ttlSeconds, NX: true });
    return result === 'OK';
  }

  /**
   * Освободить блокировку
   */
  async releaseLock(lockKey: string): Promise<void> {
    await this.client.del(lockKey);
  }

  /**
   * Rate limiting: проверить лимит
   */
  async checkRateLimit(key: string, limit: number, windowSeconds: number): Promise<boolean> {
    const rateKey = `rate:${key}`;
    const current = await this.get(rateKey);

    if (!current) {
      await this.set(rateKey, '1', windowSeconds);
      return true;
    }

    const count = parseInt(current);
    if (count >= limit) {
      return false;
    }

    await this.incr(rateKey);
    return true;
  }

  /**
   * Публикация в канал
   */
  async publish(channel: string, message: string): Promise<number> {
    return this.client.publish(channel, message);
  }

  /**
   * Очистить ключи по паттерну
   */
  async deleteByPattern(pattern: string): Promise<number> {
    let deleted = 0;
    let cursor = 0;

    do {
      const result = await this.client.scan(cursor, { MATCH: pattern, COUNT: 100 });
      cursor = result.cursor;

      if (result.keys.length > 0) {
        await this.client.del(result.keys);
        deleted += result.keys.length;
      }
    } while (cursor !== 0);

    return deleted;
  }
}
