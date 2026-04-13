#!/bin/bash
# InfluxDB initialization script

# Создание дополнительных bucket'ов
influx bucket create --name aggregates --org bi_service --retention 730d --token bi-influxdb-admin-token
influx bucket create --name events --org bi_service --retention 730d --token bi-influxdb-admin-token
influx bucket create --name raw_telemetry --org bi_service --retention 730d --token bi-influxdb-admin-token

echo "InfluxDB buckets created successfully"

# Создание retention policies
influx v1 dbrp create \
  --bucket-id $(influx bucket list --name telemetry --json --token bi-influxdb-admin-token | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4) \
  --db bi_service \
  --rp autogen \
  --org bi_service \
  --token bi-influxdb-admin-token \
  --default

echo "InfluxDB retention policies configured"
