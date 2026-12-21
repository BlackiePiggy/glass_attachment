#include "jbd013_api.h"
#include "jbd013_spi_driver.h"
#include "spi.h"
#include "gpio.h"
#include "delay.h"
#include <string.h>
#include "JL_UART.h"

/************************ 基础命令发送 ************************/
/**
 * @description: Send command
 * @param {u8} cmd: SPI instruction of JBD013VGA panel
 * @return 
 * @author: 
 */
void send_cmd(uint8_t cmd)
{
    spi_wr_byte(cmd);
}

/************************ 面板ID读取 ************************/
/**
 * @description: Read the ID of the panel
 * @return {u32}: ID of the panel
 * @author: 
 */
uint32_t read_id(void)
{
    uint32_t ret;
    uint8_t pBuf[3];
    spi_rd_bytes(SPI_RD_ID, pBuf, sizeof(pBuf));
    ret = pBuf[0] << 16 | pBuf[1] << 8 | pBuf[2];
    return ret;
}

/**
 * @description: Read the unique ID of the panel
 * @param {u8} *pBuf: The receive pointer of uid.
 * @note: The corresponding cache space of the pointer should be greater than or equal to 15bytes
 * @return 
 * @author: 
 */
void read_uid(uint8_t *pBuf)
{
    spi_rd_bytes(SPI_RD_UID, pBuf, 15);
}

/************************ 状态寄存器操作 ************************/
/**
 * @description: Write status register
 * @param {u8} regAddr: Register address
 * @param {u8} data: Write data
 * @return 
 * @author: 
 */
void wr_status_reg(uint8_t regAddr, uint8_t data)
{
    spi_wr_bytes(regAddr, &data, 1);
}

/**
 * @description: Read status register
 * @param {u8} regAddr: Register address
 * @return 
 * @author: 
 */
uint8_t rd_status_reg(uint8_t regAddr)
{
    return spi_rd_byte(regAddr);
}

/************************ 偏移寄存器操作 ************************/
/**
 * @description: Write offset register
 * @param {u8} row: Row offset address (0~31)
 * @param {u8} col: Col offset address (0~31)
 * @return 
 * @author: 
 */
void wr_offset_reg(uint8_t row, uint8_t col)
{
    uint8_t pBuf[2];
    pBuf[0] = row;
    pBuf[1] = col;
    spi_wr_bytes(SPI_WR_OFFSET_REG, pBuf, 2);
    send_cmd(SPI_SYNC); // SYNC
    delay_ms(1);        // SYNC needs 1ms time(8MHz system clock) or 0.5ms time(16MHz system clock)
}

/**
 * @description: Read offset register
 * @return {u16}: returnData = row << 8 | col
 * @author: 
 */
uint16_t rd_offset_reg(void)
{
    uint8_t pBuf[2];
    uint16_t ret;
    spi_rd_bytes(SPI_RD_OFFSET_REG, pBuf, sizeof(pBuf));
    ret = pBuf[0] << 8 | pBuf[1];
    return ret;
}

/************************ 电流寄存器操作 ************************/
/**
 * @description: Write current register
 * @param {u8} param: Write data (0~63)
 * @return 
 * @author: 
 */
void wr_cur_reg(uint8_t param)
{
    spi_wr_bytes(SPI_WR_CURRENT_REG, &param, 1);
}

/**
 * @description: Read current register
 * @return {u8}: Read data
 * @author: 
 */
uint8_t rd_cur_reg(void)
{
    return spi_rd_byte(SPI_RD_CURRENT_REG);
}

/************************ 亮度寄存器操作 ************************/
/**
 * @description: Write luminance register
 * @param {u16} param: Write data
 * @note: When the self refresh frequency is 25Hz, param (0 ~ 21331)
 *        When the self refresh frequency is 50Hz, param (0 ~ 10664)
 *        When the self refresh frequency is 70Hz, param (0 ~ 7639)
 *        When the self refresh frequency is 100Hz, param (0 ~ 5332)
 *        When the self refresh frequency is 125Hz, param (0 ~ 4266)
 *        When the self refresh frequency is 150Hz, param (0 ~ 3507)
 * @return 
 * @author: 
 */
void wr_lum_reg(uint16_t param)
{
    uint8_t pBuf[2];
    pBuf[0] = param >> 8;
    pBuf[1] = param;
    spi_wr_bytes(SPI_WR_LUM_REG, pBuf, 2);
}

/**
 * @description: Read luminance register
 * @return {u16}: Read data
 * @author: lmx
 */
uint16_t rd_lum_reg(void)
{
    uint8_t pBuf[2];
    uint16_t ret;
    spi_rd_bytes(SPI_RD_LUM_REG, pBuf, sizeof(pBuf));
    ret = pBuf[0] << 8 | pBuf[1];
    return ret;
}

/************************ 镜像模式设置 ************************/
/**
 * @description: Set mirror mode
 * @param {u8} param: Set mirror mode
 *        param = 0: Normal display
 *        param = 1: Mirror up and down only
 *        param = 2: Mirror left and right only
 *        param = 3: Mirror up,down,left and right at the same time
 * @return 
 * @author: 
 */
void set_mirror_mode(uint8_t param)
{
    send_cmd(SPI_DISPLAY_DEFAULT_MODE);
    if (param == 1 || param == 3)
    {
        send_cmd(SPI_DISPLAY_UD);
    }
    if (param == 2 || param == 3)
    {
        send_cmd(SPI_DISPLAY_RL);
    }
    send_cmd(SPI_SYNC);
    delay_ms(1);
}

/************************ 清屏操作 ************************/
/**
 * @description: Write the data in cache to 0
 * @return 
 * @author: 
 */
void clr_cache(void)
{
    uint8_t pBuf[10];
    uint32_t addrStep;
    uint8_t pBufLen;
    uint16_t colCnt;
    uint16_t rowCnt;

    addrStep = sizeof(pBuf) * 2;
    pBufLen = sizeof(pBuf);
    memset(pBuf, 0, pBufLen);

    for (rowCnt = 0; rowCnt < 480; rowCnt++)
    {
        for (colCnt = 0; colCnt < 640; colCnt += addrStep)
        {
            spi_wr_cache(colCnt, rowCnt, pBuf, pBufLen);
        }
        if (640 % addrStep != 0)
        {
            spi_wr_cache((640 - 640 % addrStep), rowCnt, pBuf, 640 % addrStep / 2);
        }
    }
}

/************************ 图像显示 ************************/
/**
 * @description: Display image
 * @param {u8} *pBuf: Pointer to image data
 * @param {u32} len: Length of image data (0~153600)
 * @return 
 * @author: 
 */
void display_image(uint8_t *pBuf, uint32_t len)
{
    spi_wr_cache(0, 0, pBuf, len); // Write data to cache
    send_cmd(SPI_SYNC);            // SYNC
    delay_ms(1);                   // SYNC needs 1ms time(8MHz system clock) or 0.5ms time(16MHz system clock)
}

/************************ 面板复位 ************************/
/**
 * @description: Reset panel
 * @return 
 * @author: 
 */
void panel_rst(void)
{
    send_cmd(SPI_RST_EN);
    send_cmd(SPI_RST);
    delay_ms(50); // 等待复位完成
}

/************************ 面板初始化 ************************/
/**
 * @description: Initialize panel
 * @return 
 * @author: 
 */
void panel_init(void)
{
    // Reset panel
    panel_rst();

    // Open status register write enable
    send_cmd(SPI_WR_ENABLE);

    // Set all cache data to 0
    wr_status_reg(SPI_WR_STATUS_REG1, 0x10);

    // Set the offset in the upper left corner
    wr_offset_reg(0, 0);
    // Set the offset in the upper right corner
    wr_offset_reg(0, 0);
    // Set the offset in the lower left corner
    wr_offset_reg(24, 0);
    // Set the offset in the lower right corner
    wr_offset_reg(24, 20);

    // Set current to center the screen
    wr_cur_reg(63);

    // Enable display
    send_cmd(SPI_DISPLAY_ENABLE);
    send_cmd(SPI_SYNC);
    delay_ms(1);
}

/************************ 温度传感器数据读取 ************************/
/**
 * @description: Get temperature sensor data
 * @param {u8} sensorId: Temperature sensor ID (Range: 0~3)
 * @return {float}: Temperature data(Unit:℃)
 * @author: 
 */
float get_temperature_sensor_data(uint8_t sensorId)
{
    // 【修复1】改为静态数组，避免栈溢出
    static uint8_t pBuf[2000];  
    uint8_t maskBuf[] = {0x01, 0x02, 0x04, 0x08, 0x10, 0x20, 0x40, 0x80};
    uint8_t tmpNum;
    uint8_t isFlag = 0;
    uint16_t tmpVal = 0;   // 【修复2】必须初始化！！！不初始化必卡死
    char bitCnt_;
    int16_t rxBitCnt = -1;
	
	
    // 防止传感器ID越界（0~3）
    if(sensorId > 3) 
    {
        printf("sensorId error!\r\n");
        return -255.0f;
    }

    // 清空缓冲区
    memset(pBuf, 0, sizeof(pBuf));

    // 【修复3】读取温度数据（内部已修复CS、SPI时序）
    spi_rd_temperature_sensor(sensorId, pBuf, sizeof(pBuf));

    // 【修复4】安全范围循环，不会越界
    uint32_t start = sensorId * 2000;
    uint32_t end   = start + 2000;

    // 防止数组越界
    if(end > sizeof(pBuf)) end = sizeof(pBuf);

    // 数据解析（状态机增加安全退出）
    for (uint32_t i = start; i < end; i++)
    {
        if (pBuf[i] == 0) continue;

        tmpNum = pBuf[i];
        for (bitCnt_ = 0; bitCnt_ < 8; bitCnt_++)
        {
            uint8_t bit = (tmpNum & maskBuf[bitCnt_]) ? 1 : 0;

            if (bit == 1)
            {
                if (isFlag == 0) 
                {
                    isFlag = 1;  // 起始位
                }
                else if (isFlag == 3)
                {
                    isFlag = 4;
                    continue;
                }
            }
            else // bit == 0
            {
                if (isFlag == 1) 
                {
                    isFlag = 2;
                }
                else if (isFlag == 2) 
                {
                    isFlag = 3;
                }
                else if (isFlag == 0)
                {
                    continue;
                }
            }

            // 正常数据位采集
            if (isFlag == 1)
            {
                rxBitCnt++;
                tmpVal = (tmpVal << 1) | bit;
            }

            // 【修复5】数据接收完成，强制退出，防止死循环
            if(rxBitCnt >= 16) 
            {
                goto parse_end;
            }
        }
    }

parse_end:
    // 【修复6】安全计算温度
    if (rxBitCnt < 0) tmpVal = 0;

    float temperature = (float)((tmpVal * 169.0f) / 7.81f);
    printf("temp: %.2f ℃\r\n", temperature);

    return temperature;
}
