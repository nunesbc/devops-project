# devops-project

para rodar statische-pagina
docker build -t statische-pagina .
docker run --name statische-pagina-container -d -p 8080:80 statische-pagina

ref poll-manager/server/Dockerfile --> https://medium.com/@anuragabcr/running-an-express-server-in-docker-8fa51fbd2b61

ref poll-manager/database/Dokerfile --> https://dev.to/vishak369/mysql-dockerfile-docker-container-1phb
--> https://hub.docker.com/_/mysql
--> https://dev.to/deborahemeni1/run-a-mysql-container-with-persistent-storage-using-docker-volumes-49ma
--> https://hub.docker.com/r/mysql/mysql-server

ref dockernetwerk

https://dev.to/rflpazini/docker-network-o-guia-definitivo-para-conectar-seus-containers-1h03

https://labub.medium.com/integrar-minhas-aplica%C3%A7%C3%B5es-entre-cont%C3%AAineres-docker-c959d353e86a

ref backup
https://www.cloudsigma.com/pt/blog/sharing-data-between-docker-containers
https://medium.com/@habbema/docker-volumes-network-5311bf74918c

databasus
https://github.com/databasus/databasus
https://hub.docker.com/r/databasus/databasus
https://medium.com/@pawale7663/databasus-open-source-backup-tool-for-postgresql-mysql-and-mongodb-c3566ceb9c48
https://medium.com/@x0goe/how-to-backup-mysql-in-docker-5-strategies-that-actually-work-0e8c003d261a

ref front-end 
https://www.docker.com/blog/how-to-dockerize-react-app/
https://medium.com/@kiruthikaganesan757/containerizing-my-react-js-app-with-docker-00814df009b6

docker compose up -d --build
docker compose down

traefic ref

https://doc.traefik.io/traefik/master/setup/docker/
https://doc.traefik.io/traefik/master/reference/routing-configuration/http/middlewares/basicauth/
https://doc.traefik.io/traefik/reference/install-configuration/api-dashboard/
https://www.ssdnodes.com/blog/traefik-as-a-reverse-proxy-for-multiple-hosts-docker-compose/
https://medium.com/@patilruchira611/reverse-proxies-traefik-how-it-actually-works-bd0357eccdcf
https://www.jewhurst.com/deploying-traefik-as-a-reverse-proxy/