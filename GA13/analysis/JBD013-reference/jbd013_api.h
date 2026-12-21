#ifndef __JBD013_API_H
#define __JBD013_API_H
#include "main.h"
#include <stdint.h>
#include <stdbool.h>


/************************ JBD013VGA instruction ************************/
#define SPI_RD_ID              0x9F
#define SPI_RD_UID             0xAB
#define SPI_DEEP_POWER_DOWN    0xB9
#define SPI_RST_EN             0x66
#define SPI_RST                0x99
#define SPI_SYNC               0x97
#define SPI_DISPLAY_ENABLE     0xA3
#define SPI_DISPLAY_DISABLE    0xA9
#define SPI_DISPLAY_DEFAULT_MODE 0x71
#define SPI_DISPLAY_UD         0x72
#define SPI_DISPLAY_RL         0x73
#define SPI_WR_LUM_REG         0x36
#define SPI_RD_LUM_REG         0x37
#define SPI_WR_CURRENT_REG     0x46
#define SPI_RD_CURRENT_REG     0x47
#define SPI_WR_OFFSET_REG      0xC0
#define SPI_RD_OFFSET_REG      0xC1
#define SPI_WR_CACHE           0x02
#define SPI_RD_CACHE           0x03
#define SPI_WR_CACHE_QSPI      0x62
#define SPI_RD_CACHE_QSPI      0x63
#define SPI_WR_CACHE_1BIT_QSPI 0x52
#define SPI_RD_CACHE_1BIT_QSPI 0x53
#define SPI_WR_CACHE_FAST_1BIT_QSPI 0x54
#define SPI_WR_ENABLE          0x06
#define SPI_WR_DISABLE         0x04
#define SPI_WR_STATUS_REG1     0x01
#define SPI_RD_STATUS_REG1     0x05
#define SPI_WR_STATUS_REG2     0x31
#define SPI_RD_STATUS_REG2     0x35
#define SPI_WR_STATUS_REG3     0x57
#define SPI_RD_STATUS_REG3     0x59
#define SPI_RD_CHECK_SUM_REG   0x42
#define SPI_RD_OTP             0x81
#define SPI_WR_OTP             0x82
#define SPI_SELF_TEST_ALL_OFF  0x13//自检_全开
#define SPI_SELF_TEST_ALL_ON   0x14//自检_全关
#define SPI_SELF_TEST_CHK_I    0x15//自检_九宫格测试1
#define SPI_SELF_TEST_CHK_II   0x16//自检_九宫格测试2
#define SPI_RD_TEMP_SENSOR     0x26

/************************ JBD013VGA api ************************/

void send_cmd(uint8_t cmd);// 最基础 SPI 单字节命令发送
uint32_t read_id(void);// 读面板 ID
void read_uid(uint8_t *pBuf);// 读唯一芯片序列号 UID
void wr_status_reg(uint8_t regAddr, uint8_t data);// 状态寄存器写
uint8_t rd_status_reg(uint8_t regAddr);// 状态寄存器读
void wr_offset_reg(uint8_t row, uint8_t col);// 写显示偏移 (屏幕居中 / 对齐)
uint16_t rd_offset_reg(void);// 读偏移
void wr_cur_reg(uint8_t param);// 写电流寄存器
uint8_t rd_cur_reg(void);// 读电流寄存器
void wr_lum_reg(uint16_t param);// 写亮度寄存器 (16bit)
uint16_t rd_lum_reg(void);// 读亮度寄存器 (16bit)
void set_mirror_mode(uint8_t param);// 镜像控制
void clr_cache(void);// 全屏清屏 (写 0)
void display_image(uint8_t *pBuf, uint32_t len);// 显示一帧图像
void panel_rst(void);// 面板硬复位
void panel_init(void);// 完整初始化 (核心)
float get_temperature_sensor_data(uint8_t sensorId);// 温度读取


#endif
