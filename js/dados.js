// Todo o conteúdo editável do site mora aqui: integrantes, anos, títulos e imprensa.

// Sem foto? Deixe `foto` de fora: o site desenha uma silhueta no lugar.
const PESSOAS = {
  alex: { nome: 'Alexsandro Trindade', papel: 'Treinador', foto: 'assets/equipe/alex.webp?v=4' },
  tomas: { nome: 'Tomás Freitas', papel: 'Engenheiro', foto: 'assets/equipe/tomas.webp?v=4' },
  fernando: { nome: 'Fernando Otto', papel: 'Programador', foto: 'assets/equipe/fernando.webp?v=4' },
  jeffersson: { nome: 'Jeffersson Kauan', papel: 'Programador', foto: 'assets/equipe/jeffersson.webp?v=4' },
  raisla: { nome: 'Raisla Fernandes', papel: 'Integrante' },
  alan: { nome: 'Alan Brito', papel: 'Integrante' },
  ian: { nome: 'Ian Andrade', papel: 'Integrante' }
};

// A formação de 2027, da esquerda para a direita, com o capitão no meio.
const EQUIPE = [
  { id: 'fernando', papel: 'Programador', texto: 'Escreve o código que faz o robô ler a pista, achar o adversário e decidir sozinho o próximo movimento.' },
  { id: 'tomas', papel: 'Engenheiro', texto: 'Atual capitão da Ares. Participa de cada robô do começo ao fim, da engenharia à programação.' },
  { id: 'alex', papel: 'Treinador', texto: 'Pioneiro da robótica no sertão paraibano. O professor que formou a primeira Ares e hoje prepara a equipe para o mundial.' }
];

// `equipe` é a fila da frente, da esquerda para a direita, e `atras` é a de trás. O `capitao` fica na frente de todos.
// Ano sem equipe leva `pausa`: a palavra ocupa o lugar das pessoas.
const ANOS = [
  { ano: 2019, capitao: 'ian', equipe: ['ian', 'alex'],
    frase: 'Ian é o primeiro capitão. A Ares estreia na Olimpíada Brasileira de Robótica e já sobe ao pódio.',
    feitos: ['3º lugar na etapa regional da OBR', 'Melhor Escola Pública na final estadual da OBR'] },
  { ano: 2020, equipe: [], pausa: 'Pandemia', frase: 'O ano em que tudo parou.', feitos: [] },
  { ano: 2021, equipe: [], pausa: 'Pandemia', frase: 'Mais um ano de espera. A volta vem em 2022, com uma formação nova.', feitos: [] },
  { ano: 2022, capitao: 'ian', equipe: ['fernando', 'ian', 'alex'], atras: ['alan'],
    frase: 'Depois da pandemia, a Ares volta com uma formação nova e vence os primeiros títulos, no sumô online.',
    feitos: ['3º lugar na etapa estadual da OBR', '2º lugar na Viagem ao Centro da Terra, International Tournament of Robots', 'Vice-campeã na Viagem ao Centro da Terra, Torneio Juvenil de Robótica'] },
  { ano: 2023, capitao: 'tomas', equipe: ['fernando', 'tomas', 'alex'], atras: ['alan', 'raisla'],
    frase: 'Três estudantes do interior do Rio Grande do Norte cruzam a divisa para estudar no IFPB de Catolé do Rocha. Vem o primeiro título estadual da OBR.',
    feitos: ['8º lugar do Brasil na OBR, em Salvador', 'Prêmio de Melhor Estratégia de Resgate na OBR nacional', 'Finalista da Mostra Nacional de Robótica, com bolsa CNPq Júnior'] },
  { ano: 2024, capitao: 'tomas', equipe: ['fernando', 'tomas', 'alex'], atras: ['alan', 'raisla'],
    frase: 'Bicampeã estadual da OBR e quarta melhor equipe do Brasil.',
    feitos: ['4º lugar do Brasil na OBR, em Goiânia', 'Prêmio de Divulgação Científica na OBR nacional', 'Convocada para a Super Regional das Américas e para a RoboCup 2025'] },
  { ano: 2025, capitao: 'tomas', equipe: ['fernando', 'tomas', 'alex'], atras: ['jeffersson'],
    frase: 'A equipe chega a Cajazeiras e garante, em São Paulo, a vaga para o torneio internacional no Chile.',
    feitos: ['Vice-campeã nacional no Sumô 1,5 kg, Torneio Juvenil de Robótica'] },
  { ano: 2026, capitao: 'tomas', equipe: ['fernando', 'tomas', 'alex'], atras: ['jeffersson'],
    frase: 'O maior ano da história: três títulos no Chile, ouro no Maranhão e no Ceará, e a vaga para o mundial na Grécia.',
    feitos: ['2º lugar no Cabo de Guerra, International Tournament of Robots, em Santiago', 'Classificada para representar o Brasil no mundial, na Grécia'] },
  { ano: 2027, capitao: 'tomas', equipe: ['fernando', 'tomas', 'alex'],
    frase: 'Temporada nova, com a vaga no mundial da Grécia já garantida.', feitos: [] }
];

// A história em capítulos. O mapa acompanha: `quadro` é o que aparece ([oeste, sul, leste, norte], em graus),
// `destaque` pinta estados (código do IBGE) ou países (sigla) e `rota` liga os lugares, na ordem.
const LUGARES = {
  catole: ['Catolé do Rocha', -37.747, -6.344], joaopessoa: ['João Pessoa', -34.88, -7.12], rn: ['Rio Grande do Norte', -36.7, -5.75],
  salvador: ['Salvador', -38.5, -12.97], goiania: ['Goiânia', -49.25, -16.68], cajazeiras: ['Cajazeiras', -38.557, -6.89],
  saopaulo: ['São Paulo', -46.63, -23.55], santiago: ['Santiago', -70.65, -33.45], maranhao: ['Maranhão', -44.3, -2.6],
  ceara: ['Fortaleza', -38.54, -3.75], grecia: ['Grécia', 23.7, 38]
};
const HISTORIA = [
  { ano: '2019', titulo: 'Um estudante e um professor', quadro: [-39, -8.5, -34.6, -5.7], destaque: [], rota: ['catole', 'joaopessoa'],
    texto: 'No IFPB de Catolé do Rocha, Ian Andrade, do 1º ano, é o primeiro capitão da Ares, ao lado do professor Alexsandro Trindade, que prepara equipes no campus desde 2017. Na estreia, em João Pessoa, vêm o 3º lugar na regional da Olimpíada Brasileira de Robótica e o prêmio de Melhor Escola Pública na final estadual.' },
  { ano: '2022', titulo: 'A volta depois da pandemia', quadro: [-39.4, -8.6, -34.4, -4.5], destaque: [], rota: ['catole'],
    texto: 'Depois de dois anos de pandemia, a Ares recomeça em Catolé do Rocha, com uma formação nova. As provas são online, e delas saem os primeiros títulos: Sumô 1,5 kg no International Tournament of Robots e na etapa nacional do Torneio Juvenil de Robótica. Na OBR, vem o pódio estadual.' },
  { ano: '2023', titulo: 'Do 10º lugar ao título', quadro: [-47, -18.6, -33.5, -2], destaque: ['24', '29'], rota: ['rn', 'catole', 'joaopessoa', 'salvador'],
    texto: 'Três estudantes do interior do Rio Grande do Norte cruzam a divisa para estudar em Catolé do Rocha. A equipe treina até nas férias. Na OBR, fecha a primeira rodada em 10º lugar e sai de João Pessoa campeã da Paraíba. Na final nacional, em Salvador, termina em 8º lugar.',
    fala: 'Conseguimos compreender que a vitória só vem com muita batalha e esforço, e que persistir é o mais importante.', quem: 'Tomás Freitas, ao Portal IFPB' },
  { ano: '2024', titulo: 'Bicampeã e quarta do Brasil', quadro: [-56, -21, -33, -1], destaque: ['52'], rota: ['catole', 'joaopessoa', 'goiania'],
    texto: 'A Ares repete o título estadual e chega à final nacional da OBR, em Goiânia. Volta com o 4º lugar, o prêmio de Divulgação Científica e a convocação para a Super Regional das Américas e para a RoboCup.',
    fala: 'Eles treinavam manhã, tarde e noite, mesmo na greve eles iam.', quem: 'Alexsandro Trindade, treinador' },
  { ano: '2025', titulo: 'A mudança para Cajazeiras', quadro: [-62, -30, -33, 1], destaque: ['35'], rota: ['catole', 'cajazeiras', 'saopaulo'],
    texto: 'A Ares troca de cidade e estreia pelo campus de Cajazeiras com o título paraibano de sumô. Em São Paulo, é vice-campeã nacional e garante a vaga para o torneio internacional no Chile.' },
  { ano: '2026', titulo: 'Três títulos no Chile', quadro: [-84, -46, -32, 6], destaque: ['CHL', '21', '23'], rota: ['cajazeiras', 'santiago', 'maranhao', 'ceara'],
    texto: 'Em Santiago, a Ares vence três provas do International Tournament of Robots. Depois vêm o ouro na Liga Nacional de Robótica, no Maranhão, com a vaga para o mundial, e o ouro no CONNEPI, em Fortaleza.' },
  { ano: 'Grécia', titulo: 'O próximo ponto do mapa', quadro: [-88, -42, 46, 60], destaque: ['GRC'], rota: ['cajazeiras', 'grecia'], falta: true,
    texto: 'A vaga no mundial está garantida. Falta a viagem.', chamada: 'Leve a Ares à Grécia' }
];

// Um título por linha: [ano, modalidade, competição, lugar]
const TJR = 'Torneio Juvenil de Robótica', OBR = 'Olimpíada Brasileira de Robótica', ITR = 'International Tournament of Robots';
const TITULOS = [
  [2022, 'Sumô 1,5 kg', ITR, 'Online'],
  [2022, 'Sumô 1,5 kg', `${TJR}, etapa nacional`, 'Online'],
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
