#ifndef __JBD013_SPI_DRIVER_H
#define __JBD013_SPI_DRIVER_H
#include "main.h"
#include <stdint.h>
#include <stdbool.h>
#include "stm32h7xx_hal.h"


// SPI 基础操作
void set_spi_cs_pin(uint8_t val);
void spi_tx_byte(uint8_t param);
uint8_t   spi_rx_byte(void);
void spi_wr_byte(uint8_t param);
uint8_t   spi_rd_byte(uint8_t cmd);
void spi_wr_bytes(uint8_t cmd, uint8_t *pBuf, uint32_t len);
void spi_rd_bytes(uint8_t cmd, uint8_t *pBuf, uint32_t len);

// 面板缓存操作
void spi_rd_cache(uint16_t col, uint16_t row, uint8_t *pBuf, uint32_t len);
void spi_wr_cache(uint16_t col, uint16_t row, uint8_t *pBuf, uint32_t len);

// 温度传感器
void spi_rd_temperature_sensor(uint8_t sensorId, uint8_t *pBuf, uint16_t len);

#endif
