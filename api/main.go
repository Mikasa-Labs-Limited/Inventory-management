package main

import (
	"net/http"
	"os"
	"strconv"
	"time"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

type Product struct {
	ID        uint      `json:"id" gorm:"primaryKey"`
	Name      string    `json:"name" gorm:"not null"`
	SKU       string    `json:"sku" gorm:"uniqueIndex;not null"`
	Category  string    `json:"category" gorm:"not null"`
	Stock     int       `json:"stock" gorm:"not null"`
	Unit      string    `json:"unit" gorm:"not null"`
	Price     float64   `json:"price" gorm:"not null"`
	Supplier  string    `json:"supplier"`
	Status    string    `json:"status" gorm:"not null"`
	CreatedAt time.Time `json:"createdAt"`
	UpdatedAt time.Time `json:"updatedAt"`
}

func main() {
	dsn := os.Getenv("DATABASE_URL")
	if dsn == "" {
		dsn = "host=localhost user=inventory password=inventory dbname=inventory port=5432 sslmode=disable"
	}

	db, err := gorm.Open(postgres.Open(dsn), &gorm.Config{})
	if err != nil {
		panic("failed to connect to database: " + err.Error())
	}
	if err := db.AutoMigrate(&Product{}); err != nil {
		panic("failed to migrate database: " + err.Error())
	}

	seed(db)

	r := gin.Default()
	r.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"http://localhost:3000"},
		AllowMethods:     []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Accept"},
		AllowCredentials: true,
	}))

	r.GET("/health", func(c *gin.Context) { c.JSON(http.StatusOK, gin.H{"status": "ok"}) })

	r.GET("/api/products", func(c *gin.Context) {
		var products []Product
		query := db
		if search := c.Query("search"); search != "" {
			search = "%" + search + "%"
			query = query.Where("name ILIKE ? OR sku ILIKE ? OR supplier ILIKE ?", search, search, search)
		}
		if category := c.Query("category"); category != "" {
			query = query.Where("category = ?", category)
		}
		if err := query.Order("id asc").Find(&products).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
		c.JSON(http.StatusOK, products)
	})

	r.GET("/api/products/:id", func(c *gin.Context) {
		var product Product
		if err := db.First(&product, c.Param("id")).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "product not found"})
			return
		}
		c.JSON(http.StatusOK, product)
	})

	r.POST("/api/products", func(c *gin.Context) {
		var product Product
		if err := c.ShouldBindJSON(&product); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}
		product.Status = productStatus(product.Stock)
		if product.Unit == "" {
			product.Unit = "pcs"
		}
		if err := db.Create(&product).Error; err != nil {
			c.JSON(http.StatusConflict, gin.H{"error": err.Error()})
			return
		}
		c.JSON(http.StatusCreated, product)
	})

	r.POST("/api/products/:id/adjust", func(c *gin.Context) {
		var product Product
		if err := db.First(&product, c.Param("id")).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "product not found"})
			return
		}
		var adjustment struct {
			Quantity int `json:"quantity"`
		}
		if err := c.ShouldBindJSON(&adjustment); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}
		product.Stock += adjustment.Quantity
		if product.Stock < 0 {
			c.JSON(http.StatusBadRequest, gin.H{"error": "stock cannot be negative"})
			return
		}
		product.Status = productStatus(product.Stock)
		db.Save(&product)
		c.JSON(http.StatusOK, product)
	})

	r.PUT("/api/products/:id", func(c *gin.Context) {
		var product Product
		if err := db.First(&product, c.Param("id")).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "product not found"})
			return
		}
		var input Product
		if err := c.ShouldBindJSON(&input); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}
		input.Status = productStatus(input.Stock)
		db.Model(&product).Updates(input)
		db.First(&product, c.Param("id"))
		c.JSON(http.StatusOK, product)
	})

	r.DELETE("/api/products/:id", func(c *gin.Context) {
		id, err := strconv.Atoi(c.Param("id"))
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid id"})
			return
		}
		if err := db.Delete(&Product{}, id).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
		c.Status(http.StatusNoContent)
	})

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	r.Run(":" + port)
}

func productStatus(stock int) string {
	if stock <= 0 {
		return "Out of stock"
	}
	if stock < 25 {
		return "Low stock"
	}
	return "In stock"
}

func seed(db *gorm.DB) {
	var count int64
	db.Model(&Product{}).Count(&count)
	if count > 0 {
		return
	}
	db.Create(&[]Product{
		{Name:"Wireless Keyboard", SKU:"EL-2048", Category:"Electronics", Stock:148, Unit:"pcs", Price:45, Supplier:"TechSource", Status:"In stock"},
		{Name:"Ergonomic Chair", SKU:"FU-1082", Category:"Furniture", Stock:24, Unit:"pcs", Price:189, Supplier:"ComfortCo", Status:"Low stock"},
		{Name:"USB-C Hub 7-in-1", SKU:"EL-3156", Category:"Electronics", Stock:86, Unit:"pcs", Price:59, Supplier:"TechSource", Status:"In stock"},
		{Name:"A5 Notebook Set", SKU:"ST-4421", Category:"Stationery", Stock:0, Unit:"packs", Price:12, Supplier:"PaperMart", Status:"Out of stock"},
		{Name:"Desk Lamp", SKU:"OF-2093", Category:"Office", Stock:42, Unit:"pcs", Price:34, Supplier:"BrightWorks", Status:"In stock"},
		{Name:"Premium Backpack", SKU:"AC-1834", Category:"Accessories", Stock:17, Unit:"pcs", Price:72, Supplier:"UrbanGear", Status:"Low stock"},
	})
}
