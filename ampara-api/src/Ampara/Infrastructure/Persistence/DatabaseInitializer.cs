using Ampara.Application.Common;
using Ampara.Domain.Adoptions;
using Ampara.Domain.Animals;
using Ampara.Domain.Enums;
using Ampara.Domain.Users;
using Microsoft.EntityFrameworkCore;

namespace Ampara.Infrastructure.Persistence;

// Development only: applies the migrations and inserts demo data (staff, adopters, 20 animals and
// adoption requests), so both the public landing page and the admin dashboard have rich data to show.
public static class DatabaseInitializer
{
    public static async Task InitializeAsync(IServiceProvider services)
    {
        using var scope = services.CreateScope();
        var provider = scope.ServiceProvider;
        var db = provider.GetRequiredService<AppDbContext>();
        var logger = provider.GetRequiredService<ILoggerFactory>().CreateLogger(nameof(DatabaseInitializer));

        try
        {
            await db.Database.MigrateAsync();

            var password = provider.GetRequiredService<IConfiguration>()["Seed:DemoPassword"];
            if (string.IsNullOrWhiteSpace(password))
            {
                logger.LogWarning("Seed:DemoPassword não configurado; os dados de demonstração não foram criados.");
                return;
            }

            var hasher = provider.GetRequiredService<IPasswordHasher>();
            var now = provider.GetRequiredService<TimeProvider>().GetUtcNow();

            if (!await db.Users.AnyAsync())
            {
                await SeedAsync(db, hasher, password, now);
                return;
            }

            await EnsureExpandedDemoDataAsync(db, hasher, password, now);
        }
        catch (Exception ex) when (ex is Npgsql.NpgsqlException or InvalidOperationException)
        {
            // Lets the API start (Swagger) even before PostgreSQL is running.
            logger.LogError(ex, "Não foi possível preparar o banco. Confira a connection string e se o PostgreSQL está rodando.");
        }
    }

    private static async Task SeedAsync(AppDbContext db, IPasswordHasher hasher, string password, DateTimeOffset now)
    {
        var hash = hasher.Hash(password);
        var admin = User.Register("Mariana Costa", "admin@ampara.local", null, UserRoleEnum.SuperAdmin, hash, now.AddDays(-150));
        var staff = User.Register("Rafael Mendes", "rafael@ampara.local", "(11) 98888-1020", UserRoleEnum.Admin, hash, now.AddDays(-120));
        var ana = User.Register("Ana Souza", "adotante@ampara.local", "(11) 99999-0123", UserRoleEnum.Adopter, hash, now.AddDays(-150));
        var lucas = User.Register("Lucas Ferreira", "lucas@ampara.local", "(11) 99412-3344", UserRoleEnum.Adopter, hash, now.AddDays(-90));
        var camila = User.Register("Camila Rocha", "camila@ampara.local", "(11) 99765-8811", UserRoleEnum.Adopter, hash, now.AddDays(-60));
        db.Users.AddRange(admin, staff, ana, lucas, camila);

        var today = DateOnly.FromDateTime(now.UtcDateTime);
        Animal Register(
            string name,
            SpeciesEnum species,
            SexEnum sex,
            AnimalSizeEnum size,
            int ageMonths,
            int daysAgo,
            string description,
            bool isVaccinated = true,
            bool isNeutered = true,
            bool isDewormed = true,
            AnimalStatusEnum status = AnimalStatusEnum.Available) =>
            Animal.Register(
                new AnimalProfile(name, species, sex, size, ageMonths, today.AddDays(-daysAgo), description, isVaccinated, isNeutered, isDewormed),
                status,
                now.AddDays(-daysAgo));

        // 13 disponíveis para adoção
        var luna = Register("Luna", SpeciesEnum.Canine, SexEnum.Female, AnimalSizeEnum.Medium, 24, 10,
            "Carinhosa e companheira. Adora passeios tranquilos e se dá muito bem com crianças.");
        var chico = Register("Chico", SpeciesEnum.Canine, SexEnum.Male, AnimalSizeEnum.Medium, 36, 20,
            "Brincalhão e cheio de energia. Ama correr no parque e buscar bolinhas.");
        var mel = Register("Mel", SpeciesEnum.Feline, SexEnum.Female, AnimalSizeEnum.Small, 18, 35,
            "Tranquila e curiosa, gosta de colo, cochilos ao sol e muito carinho.");
        var amora = Register("Amora", SpeciesEnum.Canine, SexEnum.Female, AnimalSizeEnum.Small, 5, 4,
            "Filhote alegre e sociável, está aprendendo comandos básicos e adora companhia.", isNeutered: false);
        var toby = Register("Toby", SpeciesEnum.Canine, SexEnum.Male, AnimalSizeEnum.Small, 14, 8,
            "Pequeno no tamanho e gigante no afeto. Ideal para apartamentos e passeios diários.");
        var pandora = Register("Pandora", SpeciesEnum.Feline, SexEnum.Female, AnimalSizeEnum.Small, 10, 12,
            "Brincalhona e muito esperta. Adora arranhadores e bolinhas com guizo.");
        var zeca = Register("Zeca", SpeciesEnum.Canine, SexEnum.Male, AnimalSizeEnum.Large, 42, 15,
            "Protetor, dócil e muito obediente. Caminha bem na guia e adora quintal.");
        var frajola = Register("Frajola", SpeciesEnum.Feline, SexEnum.Male, AnimalSizeEnum.Medium, 26, 18,
            "Gatinho de smoking super carinhoso, tranquilo e ótimo para conviver com outros gatos.");
        var cacau = Register("Cacau", SpeciesEnum.Canine, SexEnum.Female, AnimalSizeEnum.Medium, 72, 24,
            "Adulta calma e amorosa. Companheira perfeita para rotinas mais tranquilas.");
        var simba = Register("Simba", SpeciesEnum.Feline, SexEnum.Male, AnimalSizeEnum.Small, 6, 28,
            "Filhote laranjinha cheio de charme, curioso e muito apegado às pessoas.", isNeutered: false);
        var belinha = Register("Belinha", SpeciesEnum.Canine, SexEnum.Female, AnimalSizeEnum.Small, 84, 32,
            "Senhorinha muito doce e tranquila, adora dormir perto de quem cuida dela.");
        var mia = Register("Mia", SpeciesEnum.Feline, SexEnum.Female, AnimalSizeEnum.Medium, 30, 38,
            "Elegante e afetuosa. Gosta de observar a janela e receber cafuné no queixo.");
        var apolo = Register("Apolo", SpeciesEnum.Canine, SexEnum.Male, AnimalSizeEnum.Large, 18, 42,
            "Jovem ativo e muito leal. Gosta de trilhas, brincadeiras ao ar livre e atenção.");

        // 3 em tratamento
        var thor = Register("Thor", SpeciesEnum.Canine, SexEnum.Male, AnimalSizeEnum.Large, 48, 40,
            "Grande e dócil, em tratamento dermatológico com ótima evolução.", status: AnimalStatusEnum.InTreatment);
        var cafe = Register("Café", SpeciesEnum.Feline, SexEnum.Male, AnimalSizeEnum.Small, 4, 6,
            "Resgatado recentemente, em ganho de peso e finalizando vermifugação.",
            isVaccinated: false, isNeutered: false, isDewormed: true, status: AnimalStatusEnum.InTreatment);
        var dora = Register("Dora", SpeciesEnum.Canine, SexEnum.Female, AnimalSizeEnum.Medium, 30, 14,
            "Em recuperação pós-operatória da patinha, muito dócil e tranquila.", status: AnimalStatusEnum.InTreatment);

        // 4 adotados (via aprovação das solicitações abaixo)
        var fred = Register("Fred", SpeciesEnum.Canine, SexEnum.Male, AnimalSizeEnum.Medium, 22, 75,
            "Alegre e companheiro, hoje vive feliz com sua nova família.");
        var nina = Register("Nina", SpeciesEnum.Feline, SexEnum.Female, AnimalSizeEnum.Small, 12, 45,
            "Curiosa e tranquila, adora janelas.");
        var bento = Register("Bento", SpeciesEnum.Canine, SexEnum.Male, AnimalSizeEnum.Small, 60, 95,
            "Calmo e companheiro.");
        var pipoca = Register("Pipoca", SpeciesEnum.Feline, SexEnum.Male, AnimalSizeEnum.Small, 8, 140,
            "Agitado e muito carinhoso.");

        db.Animals.AddRange(
            luna, chico, mel, amora, toby, pandora, zeca, frajola, cacau, simba, belinha, mia, apolo,
            thor, cafe, dora, fred, nina, bento, pipoca);

        var anaDetails = new ApplicantDetails(
            "(11) 99999-0123",
            "Apartamento próprio, com telas de proteção.",
            "Trabalho híbrido, com companhia em casa todos os dias.",
            "Quero oferecer um lar seguro e cheio de carinho.");

        var lucasDetails = new ApplicantDetails(
            "(11) 99412-3344",
            "Casa térrea com quintal murado e área coberta.",
            "Trabalho em casa durante a manhã e passeio no fim da tarde.",
            "Já tive cães na família e tenho espaço para receber mais um amigo.");

        var camilaDetails = new ApplicantDetails(
            "(11) 99765-8811",
            "Apartamento amplo, janelas e sacada totalmente teladas.",
            "Rotina tranquila, passo boa parte do dia em home office.",
            "Procuro um companheiro carinhoso para fazer parte da família.");

        AdoptionRequest Approved(Animal animal, User applicant, ApplicantDetails applicantDetails, int daysAgo)
        {
            var request = AdoptionRequest.Submit(animal, applicant, applicantDetails, true, now.AddDays(-daysAgo - 3));
            request.Approve(now.AddDays(-daysAgo));
            return request;
        }

        AdoptionRequest Rejected(Animal animal, User applicant, ApplicantDetails applicantDetails, string reason, int daysAgo)
        {
            var request = AdoptionRequest.Submit(animal, applicant, applicantDetails, true, now.AddDays(-daysAgo - 2));
            request.Reject(reason, now.AddDays(-daysAgo));
            return request;
        }

        db.AdoptionRequests.AddRange(
            Approved(pipoca, ana, anaDetails, 110),
            Approved(bento, lucas, lucasDetails, 50),
            Approved(fred, camila, camilaDetails, 25),
            Approved(nina, ana, anaDetails, 3),
            Rejected(chico, lucas, lucasDetails, "Portão frontal ainda sem trava de segurança para cães ativos.", 12),
            AdoptionRequest.Submit(luna, ana, anaDetails, true, now.AddHours(-20)),
            AdoptionRequest.Submit(amora, lucas, lucasDetails, true, now.AddHours(-9)),
            AdoptionRequest.Submit(frajola, camila, camilaDetails, true, now.AddHours(-4)));

        await db.SaveChangesAsync();
    }

    // Enriches existing development databases that were created with the original 7-animal seed.
    private static async Task EnsureExpandedDemoDataAsync(
        AppDbContext db,
        IPasswordHasher hasher,
        string password,
        DateTimeOffset now)
    {
        if (await db.Animals.CountAsync() >= 12 || await db.Animals.AnyAsync(a => a.Name == "Amora"))
            return;

        var hash = hasher.Hash(password);

        async Task<User> EnsureUserAsync(string fullName, string email, string? phone, UserRoleEnum role, int daysAgo)
        {
            var existing = await db.Users.FirstOrDefaultAsync(u => u.Email == email);
            if (existing is not null)
                return existing;

            var created = User.Register(fullName, email, phone, role, hash, now.AddDays(-daysAgo));
            db.Users.Add(created);
            return created;
        }

        await EnsureUserAsync("Rafael Mendes", "rafael@ampara.local", "(11) 98888-1020", UserRoleEnum.Admin, 120);
        var lucas = await EnsureUserAsync("Lucas Ferreira", "lucas@ampara.local", "(11) 99412-3344", UserRoleEnum.Adopter, 90);
        var camila = await EnsureUserAsync("Camila Rocha", "camila@ampara.local", "(11) 99765-8811", UserRoleEnum.Adopter, 60);

        var today = DateOnly.FromDateTime(now.UtcDateTime);
        Animal Register(
            string name,
            SpeciesEnum species,
            SexEnum sex,
            AnimalSizeEnum size,
            int ageMonths,
            int daysAgo,
            string description,
            bool isVaccinated = true,
            bool isNeutered = true,
            bool isDewormed = true,
            AnimalStatusEnum status = AnimalStatusEnum.Available) =>
            Animal.Register(
                new AnimalProfile(name, species, sex, size, ageMonths, today.AddDays(-daysAgo), description, isVaccinated, isNeutered, isDewormed),
                status,
                now.AddDays(-daysAgo));

        var amora = Register("Amora", SpeciesEnum.Canine, SexEnum.Female, AnimalSizeEnum.Small, 5, 4,
            "Filhote alegre e sociável, está aprendendo comandos básicos e adora companhia.", isNeutered: false);
        var toby = Register("Toby", SpeciesEnum.Canine, SexEnum.Male, AnimalSizeEnum.Small, 14, 8,
            "Pequeno no tamanho e gigante no afeto. Ideal para apartamentos e passeios diários.");
        var pandora = Register("Pandora", SpeciesEnum.Feline, SexEnum.Female, AnimalSizeEnum.Small, 10, 12,
            "Brincalhona e muito esperta. Adora arranhadores e bolinhas com guizo.");
        var zeca = Register("Zeca", SpeciesEnum.Canine, SexEnum.Male, AnimalSizeEnum.Large, 42, 15,
            "Protetor, dócil e muito obediente. Caminha bem na guia e adora quintal.");
        var frajola = Register("Frajola", SpeciesEnum.Feline, SexEnum.Male, AnimalSizeEnum.Medium, 26, 18,
            "Gatinho de smoking super carinhoso, tranquilo e ótimo para conviver com outros gatos.");
        var cacau = Register("Cacau", SpeciesEnum.Canine, SexEnum.Female, AnimalSizeEnum.Medium, 72, 24,
            "Adulta calma e amorosa. Companheira perfeita para rotinas mais tranquilas.");
        var simba = Register("Simba", SpeciesEnum.Feline, SexEnum.Male, AnimalSizeEnum.Small, 6, 28,
            "Filhote laranjinha cheio de charme, curioso e muito apegado às pessoas.", isNeutered: false);
        var belinha = Register("Belinha", SpeciesEnum.Canine, SexEnum.Female, AnimalSizeEnum.Small, 84, 32,
            "Senhorinha muito doce e tranquila, adora dormir perto de quem cuida dela.");
        var mia = Register("Mia", SpeciesEnum.Feline, SexEnum.Female, AnimalSizeEnum.Medium, 30, 38,
            "Elegante e afetuosa. Gosta de observar a janela e receber cafuné no queixo.");
        var apolo = Register("Apolo", SpeciesEnum.Canine, SexEnum.Male, AnimalSizeEnum.Large, 18, 42,
            "Jovem ativo e muito leal. Gosta de trilhas, brincadeiras ao ar livre e atenção.");
        var cafe = Register("Café", SpeciesEnum.Feline, SexEnum.Male, AnimalSizeEnum.Small, 4, 6,
            "Resgatado recentemente, em ganho de peso e finalizando vermifugação.",
            isVaccinated: false, isNeutered: false, isDewormed: true, status: AnimalStatusEnum.InTreatment);
        var dora = Register("Dora", SpeciesEnum.Canine, SexEnum.Female, AnimalSizeEnum.Medium, 30, 14,
            "Em recuperação pós-operatória da patinha, muito dócil e tranquila.", status: AnimalStatusEnum.InTreatment);
        var fred = Register("Fred", SpeciesEnum.Canine, SexEnum.Male, AnimalSizeEnum.Medium, 22, 75,
            "Alegre e companheiro, hoje vive feliz com sua nova família.");

        db.Animals.AddRange(
            amora, toby, pandora, zeca, frajola, cacau, simba, belinha, mia, apolo,
            cafe, dora, fred);

        var lucasDetails = new ApplicantDetails(
            "(11) 99412-3344",
            "Casa térrea com quintal murado e área coberta.",
            "Trabalho em casa durante a manhã e passeio no fim da tarde.",
            "Já tive cães na família e tenho espaço para receber mais um amigo.");

        var camilaDetails = new ApplicantDetails(
            "(11) 99765-8811",
            "Apartamento amplo, janelas e sacada totalmente teladas.",
            "Rotina tranquila, passo boa parte do dia em home office.",
            "Procuro um companheiro carinhoso para fazer parte da família.");

        var fredApproval = AdoptionRequest.Submit(fred, camila, camilaDetails, true, now.AddDays(-28));
        fredApproval.Approve(now.AddDays(-25));

        db.AdoptionRequests.AddRange(
            fredApproval,
            AdoptionRequest.Submit(amora, lucas, lucasDetails, true, now.AddHours(-9)),
            AdoptionRequest.Submit(frajola, camila, camilaDetails, true, now.AddHours(-4)));

        await db.SaveChangesAsync();
    }
}
