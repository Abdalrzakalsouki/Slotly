# Learning log

Written by me, in my own words. One entry per stage.

For each stage: what I built, what broke, what I decided and why, what I
would do differently, and one concept I can now explain.

## Stage 0 --- Project setup

1. learnt that Nestjs work with different adopters, and it strucuture the project mainly into modulers, controllers and main file
2. learnt that oxc offer alternative to eslint, prettier and many different tools with faster Rust performance
3. learnt that with docker compose volums should point sometimes to data folder to pressist the data
4. learnt that to prevent losing redis data since it store in RAM we use appendonly yes option
5. learnt that pnpm has no ci option just like npm and we should always lock and use prod in production build
6. learnt that Nestjs has a set of steps that involve DTO (data contract for type safe), Pipes (run before the request -> transfer the data type and add validation), Interceptors (run before or after the router handler, can be used for stuffs like logging), DI (Dependency Injection, make class ask for what it needs)
7. learnt that Nestjs already offer a ready moduler for checking configuration (envoriment variables), we can also acess them by import the moduler and we can feed it a zod schema so validation missing env at startup becomes easy and clear
8. learnt that pino is prefered over the built in Nestjs logger since it is faster, lighter and more stander, in addition pino offer
   out of the box a unique id per request through pino http, knowing that pino can integrate with Nestjs and register in the root moduler
   and main to follow the same stander Nestjs pattren
9. learnt that we can wrap nestjs in a test app and use test container to
   make a real integration test for our database while keep be able to pass
   migrations to feed the test database
10. learnt that Nestjs has useFactoy, useClass, useFixed, useValue, and usally the most common is useClass, and when use it we do not
    need to explict add it, while we use useFactoy when we need value once the Nestjs init, basically like connect to database and acess the env, useFixed is to connect two providers to each others, so each one start to point to the others, useValue is for static provider
11. learnt that all services are a providers but not all providers are a services, for example we may have a provider of third party
    package which by itself in the package codebase is a service though it is out our own codebase scope
12. learnt that we use Inject in the constructor when we use none class, example like Symbole db, however class do not need that
13. learnt that @Global make the moduler in global level, which mean we do not need anymore to readd it to the other moduler to use it, learnt that though sill we need to add it to the constructor when used in services for example
14. learnt that it is perfable to use ORM templates packages like drizzle when dealing with Nestjs since it make the sql building more easier and readable over plain node psg
15. learnt that we usally use sql template when we excute sql command to prevent sql injection inside the ORM template
16. learnt that Nestjs use just "" for the route if we did not specifc a name inside the http request method, and we can make a name in the controller level where all method will start sharing it as the base
17. learnt that inside the providers we can inject other modules like useFactory db with the config service
18. learnt that whenever we want to acess and use env we use ConfigService in Nestjs
19. learnt that Nestjs will always right the status code for use and default to 200 if we did not specific, otherwise we change that through the @httpcode and this we can just make the response simple as status ok
20. learnt that a simple text or status return can go directly into the controller but any bussiness logic even if it is simple and short should go to a service for better spreation and control and readbility
21. learnt that we should handle the throw with specific expection like throw serviceNotAvaliable so Nestjs can map the correct status code -> 503 in this case
22. learnt that we can make swagger auto detect all the routes in the api and that we can also support a json version
23. learnt that it is better to make sure that one test containers run per tests
24. learnt that vitest global run before any worker, ideal place to add run the test containers and it expect setup and tear
25. learnt that it is better to spread unit, init, e2e through different vitest config file
26. learnt that for routing http response we use supertest
27. learnt that pnpm default ci install already has node + run the install with freez lock file

## Stage 1 --- Schema foundations and migrations
