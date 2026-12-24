// Todo o conteúdo editável do site mora aqui: integrantes, anos, títulos e imprensa.

// Sem foto? Deixe `foto` de fora: o site desenha uma silhueta no lugar.
const PESSOAS = {
  alex: { nome: 'Alexsandro Trindade', papel: 'Treinador', foto: 'assets/equipe/alex.webp' },
  tomas: { nome: 'Tomás Freitas', papel: 'Capitão e engenheiro', foto: 'assets/equipe/tomas.webp' },
  fernando: { nome: 'Fernando Otto', papel: 'Programador', foto: 'assets/equipe/fernando.webp' },
  jeffersson: { nome: 'Jeffersson Kauan', papel: 'Programador', foto: 'assets/equipe/jeffersson.webp' },
  raisla: { nome: 'Raisla Fernandes', papel: 'Integrante' },
  alan: { nome: 'Alan Brito', papel: 'Integrante' },
  iancarlos: { nome: 'Ian Carlos', papel: 'Integrante' },
  ian: { nome: 'Ian Andrade', papel: 'Integrante' },
  ketellyn: { nome: 'Ketellyn Vitória', papel: 'Integrante' }
};

// `equipe` segue a ordem em que as pessoas aparecem, da esquerda para a direita.
// Ano sem equipe leva `pausa`: a palavra ocupa o lugar das pessoas.
const ANOS = [
  { ano: 2019, equipe: ['ketellyn', 'alex', 'ian'],
    frase: 'Ian e Ketellyn abrem o caminho. A Ares estreia na Olimpíada Brasileira de Robótica e já sobe ao pódio.',
    feitos: ['3º lugar na etapa regional da OBR', 'Melhor Escola Pública na final estadual da OBR'] },
  { ano: 2020, equipe: [], pausa: 'Pandemia', frase: 'O ano em que tudo parou.', feitos: [] },
  { ano: 2021, equipe: [], pausa: 'Pandemia', frase: 'Mais um ano de espera. A volta vem em 2022, com uma formação nova.', feitos: [] },
  { ano: 2022, equipe: ['alan', 'fernando', 'alex', 'tomas', 'iancarlos'],
    frase: 'Três estudantes do interior do Rio Grande do Norte cruzam a divisa para estudar no IFPB de Catolé do Rocha. Nasce a formação que começa a vencer.',
    feitos: ['3º lugar na etapa estadual da OBR', '2º lugar na Viagem ao Centro da Terra, International Tournament of Robots', 'Vice-campeã na Viagem ao Centro da Terra, Torneio Juvenil de Robótica'] },
  { ano: 2023, equipe: ['alan', 'fernando', 'alex', 'tomas', 'raisla'],
    frase: 'Da 10ª posição na primeira rodada ao título estadual da OBR. O primeiro ano de campeã.',
    feitos: ['8º lugar do Brasil na OBR, em Salvador', 'Prêmio de Melhor Estratégia de Resgate na OBR nacional', 'Finalista da Mostra Nacional de Robótica, com bolsa CNPq Júnior'] },
  { ano: 2024, equipe: ['alan', 'fernando', 'alex', 'tomas', 'raisla'],
    frase: 'Bicampeã estadual da OBR e quarta melhor equipe do Brasil.',
    feitos: ['4º lugar do Brasil na OBR, em Goiânia', 'Prêmio de Divulgação Científica na OBR nacional', 'Convocada para a Super Regional das Américas e para a RoboCup 2025'] },
  { ano: 2025, equipe: ['fernando', 'tomas', 'alex', 'jeffersson'],
    frase: 'A equipe chega a Cajazeiras e garante, em São Paulo, a vaga para o torneio internacional no Chile.',
    feitos: ['Vice-campeã nacional no Sumô 1,5 kg, Torneio Juvenil de Robótica'] },
  { ano: 2026, equipe: ['tomas', 'alex', 'fernando'],
    frase: 'O maior ano da história: três títulos no Chile, ouro no Maranhão e no Ceará, e a vaga para o mundial na Grécia.',
    feitos: ['2º lugar no Cabo de Guerra, International Tournament of Robots, em Santiago', 'Classificada para representar o Brasil no mundial, na Grécia'] }
];

// Um título por linha: [ano, modalidade, competição, lugar]
const TJR = 'Torneio Juvenil de Robótica', OBR = 'Olimpíada Brasileira de Robótica', ITR = 'International Tournament of Robots';
const TITULOS = [
  [2023, 'Sumô 1,5 kg', `${TJR}, etapa estadual`, 'Paraíba'],
  [2023, 'Resgate no Plano', `${TJR}, etapa estadual`, 'Paraíba'],
  [2023, 'Resgate', `${OBR}, etapa regional`, 'Paraíba'],
  [2023, 'Resgate', `${OBR}, etapa estadual`, 'Paraíba'],
  [2023, 'Sumô 1,5 kg', ITR, 'Online'],
  [2023, 'Campeã geral', 'Mostra de Robótica do IFPB', 'Paraíba'],
  [2024, 'Sumô 1,5 kg', `${TJR}, etapa estadual`, 'Paraíba'],
  [2024, 'Resgate no Plano', `${TJR}, etapa estadual`, 'Paraíba'],
  [2024, 'Cabo de Guerra', `${TJR}, etapa estadual`, 'Paraíba'],
  [2024, 'Resgate', `${OBR}, etapa regional`, 'Paraíba'],
  [2024, 'Resgate', `${OBR}, etapa estadual`, 'Paraíba'],
  [2024, 'Sumô 1,5 kg', 'Robotec Paraíba', 'Paraíba'],
  [2024, 'Resgate', 'Robotec Paraíba', 'Paraíba'],
  [2024, 'Sumô 500 g Controlado', 'Robotec Paraíba', 'Paraíba'],
  [2025, 'Sumô 1,5 kg', `${TJR}, etapa estadual`, 'Paraíba'],
  [2026, 'Sumô 1,5 kg', `${TJR}, etapa estadual`, 'Paraíba'],
  [2026, 'Resgate no Plano', `${TJR}, etapa estadual`, 'Paraíba'],
  [2026, 'Sumô Controlado 1,5 kg', `${TJR}, etapa estadual`, 'Paraíba'],
  [2026, 'Resgate de Alto Risco', `${TJR}, etapa estadual`, 'Paraíba'],
  [2026, 'Sumô 1,5 kg', ITR, 'Santiago, Chile'],
  [2026, 'Resgate no Plano', ITR, 'Santiago, Chile'],
  [2026, 'Resgate de Alto Risco', ITR, 'Santiago, Chile'],
  [2026, 'Sumô 1,5 kg', 'Liga Nacional de Robótica', 'Maranhão'],
  [2026, 'Sumô 1,5 kg', 'CONNEPI', 'Ceará'],
  [2026, 'Sumô 1,5 kg', 'Sumô Sertão Challenge', 'Cajazeiras, Paraíba']
];

// A manchete é o título da matéria. `trecho` é citação literal; `quem`, o autor da fala (ou nada, se for do texto).
// A primeira matéria abre a seção. A que tem `fala: true` aparece como citação em destaque.
const IMPRENSA = [
  { veiculo: 'CBN Paraíba', data: '18 dez 2026', url: 'https://cbnparaiba.com.br/estudante-do-sertao-paraibano-conquista-ouro-em-robotica-e-vai-representar-o-brasil-na-grecia/',
    manchete: 'Estudante do sertão paraibano conquista ouro em robótica e vai representar o Brasil na Grécia',
    trecho: 'A vaga para o mundial na Grécia já havia sido conquistada na Liga Nacional de Robótica, no Maranhão.' },
  { veiculo: 'Blog do Cristiano Alves', data: '20 dez 2026', url: 'https://www.blogdocristianoalves.com.br/2026/12/estudante-do-sertao-paraibano-conquista.html',
    manchete: 'Estudante do sertão paraibano conquista ouro em robótica e vai representar o Brasil na Grécia' },
  { veiculo: 'Canal Noite', data: '1 abr 2026', url: 'https://canalnoite.com.br/alunos-do-ifpb-cajazeiras-conquistam-vaga-para-competicoes-de-robotica-no-chile-e-na-argentina/',
    manchete: 'Alunos do IFPB Cajazeiras conquistam vaga para competições de robótica no Chile e na Argentina',
    trecho: 'A conquista marca um avanço significativo para a robótica paraibana e reforça a presença do IFPB no cenário global de tecnologia.' },
  { veiculo: 'Difusora 1', data: '1 abr 2026', url: 'https://difusora1.com.br/alunos-de-cajazeiras-garantem-vaga-para-torneios-de-robotica-no-chile-e-na-argentina/',
    manchete: 'Alunos de Cajazeiras garantem vaga para torneios de robótica no Chile e na Argentina',
    trecho: 'A conquista reforça o trabalho de pesquisa e inovação desenvolvido no campus e projeta Cajazeiras no cenário internacional da robótica educacional.' },
  { veiculo: 'Portal da Capital', data: '2 set 2024', url: 'https://www.portaldacapital.com/2024/09/02/etapa-estadual-da-olimpiada-brasileira-de-robotica-premia-12-equipes-de-resgate-e-artistica/',
    manchete: 'Etapa Estadual da Olimpíada Brasileira de Robótica premia 12 equipes de resgate e artística',
    trecho: 'Eles treinavam manhã, tarde e noite, mesmo na greve eles iam.', quem: 'Alexsandro Trindade, treinador' },
  { veiculo: 'Portal IBI', data: '31 ago 2024', url: 'https://ibi.ong.br/noticia/138467/etapa-estadual-da-olimpiada-brasileira-de-robotica-premia-12-equipes-nas-modalidades-resgate-e-artistica',
    manchete: 'Etapa Estadual da Olimpíada Brasileira de Robótica premia 12 equipes nas modalidades resgate e artística',
    trecho: 'A robótica mudou a minha vida.', quem: 'Raisla Fernandes, integrante' },
  { veiculo: 'Vale do Piancó', data: '11 set 2023', url: 'https://valedopianco.com.br/noticia/49159/alunos-do-ifpb-de-catole-do-rocha-se-classificaram-para-competicao-nacional-de-robotica.html',
    manchete: 'Alunos do IFPB de Catolé do Rocha se classificaram para competição nacional de robótica' },
  { veiculo: 'Portal IFPB', data: '5 set 2023', url: 'https://www.ifpb.edu.br/noticias/2023/09/grupo-de-robotica-de-catole-do-rocha-se-classifica-para-etapa-final-da-obr',
    manchete: 'Grupo de robótica de Catolé do Rocha se classifica para etapa final da OBR',
    trecho: 'Conseguimos compreender que a vitória só vem com muita batalha e esforço, e que persistir é o mais importante.', quem: 'Tomás Freitas, capitão' },
  { veiculo: 'Governo da Paraíba', data: '3 set 2023', url: 'https://fundac.pb.gov.br/diretas/secretaria-da-ciencia-tecnologia-inovacao-e-ensino-superior/noticias/estudantes-mostram-talento-e-conhecimento-na-olimpiada-brasileira-de-robotica',
    manchete: 'Estudantes mostram talento e conhecimento na Olimpíada Brasileira de Robótica',
    fala: true, trecho: 'Começamos a rodada da regional em 10º lugar e terminamos campeões estaduais.', quem: 'Tomás Freitas, capitão' },
  { veiculo: 'Governo da Paraíba', data: '1 set 2023', url: 'https://fundac.pb.gov.br/diretas/secretaria-da-ciencia-tecnologia-inovacao-e-ensino-superior/noticias/etapa-estadual-da-obr-classifica-quatro-equipes-para-competicao-nacional',
    manchete: 'Etapa estadual da OBR classifica quatro equipes para competição nacional',
    trecho: 'Todo mundo se ajuda. Se não for assim, o negócio não anda para canto nenhum.', quem: 'Tomás Freitas, capitão' },
  { veiculo: 'Portal IFPB', data: '12 set 2022', url: 'https://www.ifpb.edu.br/campus/catoledorocha/noticias/2022/09/alunos-do-campus-catole-do-rocha-sao-destaque-na-etapa-estadual-da-olimpiada-brasileira-de-robotica-edicao-2022',
    manchete: 'Estudantes de Catolé irão para a nacional da Olimpíada Brasileira de Robótica',
    trecho: 'A robótica é algo que nos desperta um grande interesse.', quem: 'Equipe Ares' },
  { veiculo: 'Portal IFPB', data: '9 set 2019', url: 'https://www.ifpb.edu.br/campus/catoledorocha/noticias/2019/09/alunos-do-campus-catole-do-rocha-sao-destaques-na-xiii-olimpiada-brasileira-de-robotica-2013-etapa-paraiba',
    manchete: 'Alunos do campus Catolé do Rocha são destaques na XIII Olimpíada Brasileira de Robótica, etapa Paraíba' }
];
