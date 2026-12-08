FROM golang:1.23-alpine AS build
WORKDIR /src
COPY go.mod go.sum* ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 GOOS=linux go build -o /inventory-api .

FROM alpine:3.21
RUN apk --no-cache add ca-certificates
COPY --from=build /inventory-api /inventory-api
EXPOSE 8080
CMD ["/inventory-api"]
