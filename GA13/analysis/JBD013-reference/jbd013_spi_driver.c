#include "jbd013_spi_driver.h"
#include "jbd013_api.h"
#include "spi.h"
#include "gpio.h"
#include "delay.h"
#include "JL_UART.h"

/**
 * @Description: About API function of hardware layer
 * @version: 1.0
 * @Autor: ZJH
 * @LastEditors: ZJH
 */

// 外部声明 SPI 句柄 (由 STM32CubeMX 生成)
extern SPI_HandleTypeDef hspi1;

/************************ 引脚定义 (根据硬件修改) ************************/
#define TFT_CLK_Pin       	GPIO_PIN_5//SCK
#define TFT_CLK_GPIO_Port 	GPIOA
#define TFT_CS0_Pin      	GPIO_PIN_2//CS0
#define TFT_CS0_GPIO_Port 	GPIOA
#define TFT_CS1_Pin       	GPIO_PIN_3//CS1
#define TFT_CS1_GPIO_Port 	GPIOA
#define TFT_D0_Pin        	GPIO_PIN_7//MOSI
#define TFT_D0_GPIO_Port 	GPIOA
#define TFT_D1_Pin        	GPIO_PIN_6//MISO
#define TFT_D1_GPIO_Port 	GPIOA
//#define TFT_D2_Pin        	GPIO_PIN_8
//#define TFT_D2_GPIO_Port 	GPIOA
//#define TFT_D3_Pin        	GPIO_PIN_9
//#define TFT_D3_GPIO_Port 	GPIOA



/************************ SPI CS 控制 ************************/
/**
 * @description: Set spi_cs pin status同时控制两个片选引脚 (CS0/CS1) 的高低电平
 * @param {u8} val: spi_cs pin status bit
 * @return 
 * @author: 
 */
void set_spi_cs_pin(uint8_t val)
{
    HAL_GPIO_WritePin(TFT_CS0_GPIO_Port, TFT_CS0_Pin, (GPIO_PinState)val);
    HAL_GPIO_WritePin(TFT_CS1_GPIO_Port, TFT_CS1_Pin, (GPIO_PinState)val);
}

/************************ SPI 基础收发 ************************/
/**
 * @description: 发送单字节
 * @param {u8} param: Data sent
 * @return 
 * @author: 
 */
void spi_tx_byte(uint8_t param)
{
    //HAL_SPI_Transmit(&hspi1, &param, 1, HAL_MAX_DELAY);
	    if(HAL_SPI_Transmit(&hspi1, &param, 1, 100) != HAL_OK)
    {
        //printf("spi_单字节发送失败\n");// 发送失败可以在这里处理错误
    }
}

/**
 * @description: 接收单字节
 * @return {u8}: Received data
 * @author: 
 */
uint8_t spi_rx_byte(void)
{
    uint8_t data = 0;
    //HAL_SPI_TransmitReceive(&hspi1, (uint8_t*)&data, &data, 1, HAL_MAX_DELAY);
	    if(HAL_SPI_TransmitReceive(&hspi1, (uint8_t*)&data, &data, 1,100) != HAL_OK)
    {
        //printf("spi_单字节接收失败\n");// 接收失败可以在这里处理错误
    }	
    return data;
}

/**
 * @description: Write a byte of data (带CS控制)
 * @param {u8} param: Data written
 * @return 
 * @author: 
 */
void spi_wr_byte(uint8_t param)
{
    set_spi_cs_pin(0);
    spi_tx_byte(param);
    set_spi_cs_pin(1);
}

/**
 * @description: Read a byte of data (带CS控制)
 * @param {u8} cmd: SPI instruction
 * @return {u8}: Data read
 * @author: 
 */
uint8_t spi_rd_byte(uint8_t cmd)
{
    uint8_t ret;
    set_spi_cs_pin(0);
    spi_tx_byte(cmd);
    ret = spi_rx_byte();
    set_spi_cs_pin(1);
    return ret;
}

/**
 * @description: Write multiple bytes data (命令+数据)
 * @param {u8} cmd: SPI instruction of JBD013VGA panel
 * @param {u8} *pBuf: Pointer to write data
 * @param {u32} len: Length of data written
 * @return 
 * @author: 
 */
void spi_wr_bytes(uint8_t cmd, uint8_t *pBuf, uint32_t len)
{
    uint8_t i;
    set_spi_cs_pin(0);
    spi_tx_byte(cmd);
    for (i = 0; i < len; i++)
    {
        spi_tx_byte(pBuf[i]);
    }
    set_spi_cs_pin(1);
}

/**
 * @description: Read multiple bytes data (命令+数据)
 * @param {u8} cmd: SPI instruction of JBD013VGA panel
 * @param {u8} *pBuf: Pointer to receive data
 * @param {u32} len: Length of received data
 * @return 
 * @author: 
 */
void spi_rd_bytes(uint8_t cmd, uint8_t *pBuf, uint32_t len)
{
    uint32_t i;
    set_spi_cs_pin(0);
    spi_tx_byte(cmd);
    for (i = 0; i < len; i++)
    {
        pBuf[i] = spi_rx_byte();
    }
    set_spi_cs_pin(1);
}

/************************ 面板缓存操作 ************************/
/**
 * @description: Read data from the panel cache
 * @param {u16} col: The starting column address of the display area (0~639)
 * @param {u16} row: The starting row address of the display area (0~479)
 * @param {u8} *pBuf: Pointer to receive data
 * @param {u32} len: Length of received data (MaxLen=640*480/2=153600)
 * @return {*}
 * @author: lmx
 */
void spi_rd_cache(uint16_t col, uint16_t row, uint8_t *pBuf, uint32_t len)
{
    uint32_t i;
    uint32_t addr;

    // 计算缓存地址: 行(9bit)<<10 | 列(10bit)
    addr = ((row & 0x1FF) << 10) | (col & 0x3FF);

    set_spi_cs_pin(0);
    spi_tx_byte(SPI_RD_CACHE);    // CMD// 读缓存命令
    spi_tx_byte((uint8_t)(addr >> 16));// Addr// 地址高位
    spi_tx_byte((uint8_t)(addr >> 8)); // Addr// 地址中位
    spi_tx_byte((uint8_t)(addr));      // Addr// 地址低位
    spi_tx_byte(0xFF);            // Dummy// 空字节 (Dummy)

    for (i = 0; i < len; i++)     // Pixel data// 读取像素数据
    {
        pBuf[i] = spi_rx_byte();
    }
    set_spi_cs_pin(1);
}

/**
 * @description: Write data to the cache in the panel
 * @param {u16} col: The starting column address of the display area (0~639)
 * @param {u16} row: The starting row address of the display area (0~479)
 * @param {u8} *pBuf: Pointer to write data
 * @param {u32} len: Length of send data (MaxLen=640*480/2=153600)
 * @note: 像素格式: 4bit灰度值, 1个字节存储2个像素 (高4bit + 低4bit)
 * @return {*}
 * @author: lmx
 */
void spi_wr_cache(uint16_t col, uint16_t row, uint8_t *pBuf, uint32_t len)
{
    uint8_t tmpData;
    uint32_t i;
    uint32_t addr;
    uint16_t eCol;
    uint16_t eRow;

    // 计算结束行列
    eCol = col + (len * 2) % 640;
    eRow = row + (len * 2) / 640;

    // 先读取末尾像素，写回防止边界丢失
    spi_rd_cache(eCol, eRow, &tmpData, 1);

    addr = ((row & 0x1FF) << 10) | (col & 0x3FF);
    set_spi_cs_pin(0);

    spi_tx_byte(SPI_WR_CACHE);    // CMD
    spi_tx_byte((uint8_t)(addr >> 16));// Addr
    spi_tx_byte((uint8_t)(addr >> 8)); // Addr
    spi_tx_byte((uint8_t)(addr));      // Addr
    spi_tx_byte(0xFF);            // Dummy

    for (i = 0; i < len; i++)     // Pixel data
    {
        spi_tx_byte(pBuf[i]);
    }

    // 写回末尾像素 + 4bit dummy
    spi_tx_byte(tmpData);
    set_spi_cs_pin(1);
}

/************************ 温度传感器 ************************/
/**
 * @description: Read the data of the temperature sensor inside the panel
 * @param {u8} sensorId: Temperature sensor ID (Range: 0~3)
 * @param {u8} *pBuf: Data buf
 * @param {u16} len of pbuf(More than 2000 recommended)
 * @return {*}
 * @author: lmx
 */
void spi_rd_temperature_sensor(uint8_t sensorId, uint8_t *pBuf, uint16_t len)
{
    uint16_t i;
    set_spi_cs_pin(0);
    spi_tx_byte(SPI_RD_TEMP_SENSOR); // CMD
    spi_tx_byte(sensorId);           // sensorId
    spi_tx_byte(0);                  // dummy

    for (i = 0; i < len; i++)        // Dummy data
    {
        pBuf[i] = spi_rx_byte();
    }
    set_spi_cs_pin(1);
}
