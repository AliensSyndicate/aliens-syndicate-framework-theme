// The words of the Theme editor in the four languages of the Aliens site. The page language (html lang) picks one;
// English is the fallback. Placeholders in braces are filled by format().

const en = {
  title: 'Theme editor', tabs: 'Theme editor sections', editor: 'Editor', palettes: 'Palettes', suggestions: 'Suggestions',
  copyAll: 'Copy file', copied: 'Copied', copyFailed: 'Could not copy; select the code and copy it by hand.', resetAll: 'Reset file', confirmReset: 'Discard edits not copied?',
  template: 'Official template', templateConfirm: 'Replace the code with the official template?', noChanges: 'No changes', changes: '{count} changes', changeOne: '1 change',
  undo: 'Undo', code: 'theme.style', codeHint: 'Paste your theme.style here. Nothing is sent or saved: copy the result back into your project.',
  tokens: 'Colors', filter: 'Filter colors', theme: 'Theme', problems: '{count} problems', problemOne: '1 problem', noProblems: 'Valid theme', lastValid: 'The list and the preview show the last valid version while the code has problems.',
  line: 'Line {line}, column {column}', legacyTitle: 'This file predates the color contract', legacyBody: 'It uses the old names (--color-brand and others). Migrate it to the 76 colors per theme: your values are kept, the new colors are mixed from them, and nothing changes until you accept.',
  migrate: 'Compare migration', migrateApply: 'Use the migrated file', migrateCancel: 'Keep the original', migrateNotes: 'Notes', original: 'Original', migrated: 'Migrated',
  copyItem: 'Copy {name}', resetItem: 'Reset {name}', changed: 'changed', depends: 'Depends on {list}', invalidValue: 'Use #RRGGBB, #RRGGBBAA, var(--palette-…) or var(--color-…).',
  tooLarge: 'The file is larger than {size} characters.', fixFirst: 'Fix the problems in the code first.', value: 'Value of {name}', picker: 'Pick {name}',
  search: 'Search palettes', all: 'All', categoryNeutral: 'Neutral and minimal', categoryBlue: 'Blue and professional', categoryGreen: 'Green and natural', categoryPurple: 'Purple and creative',
  categoryWarm: 'Warm and energetic', categoryPastel: 'Pastel and soft', categoryDark: 'Dark and sophisticated', categoryVibrant: 'Expressive and vibrant',
  apply: 'Apply to the file', includeFunctional: 'Also replace the state colors (success, warning, danger, info)', functionalNote: 'State colors stay as they are unless you tick this.',
  showing: '{count} of {total} palettes', empty: 'No palette matches.', choose: 'Choose a palette to compare it with your theme.', applied: '{count} colors changed in the file.', nothingApplied: 'The file already has these colors.',
  fromTheme: 'Closest to your theme', fromThemeLead: 'Ranked by the hue of your brand, your neutrals, the depth of your dark theme and your chart colors, with AA contrast checked. Nothing leaves this page.',
  showAll: 'Show all {count}', showTop: 'Show the top 5', harmonize: 'Your brand, rebalanced', harmonizeBody: 'Keeps your brand and accent hues and recomputes the other colors for contrast.',
  fromColors: 'Start from one or two colors', fromColorsBody: 'The first color leads the brand, the second the accent. Lightness is adjusted so text stays readable.',
  firstColor: 'Brand color', secondColor: 'Accent color', useSecond: 'Use a second color', generate: 'Generate', tones: 'Tones of the brand color', compare: 'Preview',
  reasonBrandHue: 'Same brand hue family ({degrees}° apart)', reasonBrandShift: 'Brand hue moves {degrees}°', reasonNeutralBrand: 'Neutral brand: neutrals weigh most',
  reasonNeutralClose: 'Neutrals close to yours', reasonDarkDepth: 'Similar dark depth', reasonContrastAA: 'AA contrast on critical pairs', reasonContrastWarn: '{count} pairs below AA',
  preview: 'Preview', light: 'Light', dark: 'Dark', before: 'Before', after: 'After', contrast: 'Contrast', passes: 'passes', fails: 'below {required}:1',
  heading: 'Quarterly overview', body: 'Primary text sits on the page background.', secondary: 'Secondary text', tertiary: 'Tertiary text', muted: 'Muted text', disabledText: 'Disabled text',
  link: 'A link', primaryButton: 'Save', secondaryButton: 'Share', hover: 'Hover', active: 'Active', focus: 'Focus', disabled: 'Disabled',
  email: 'Email', emailPlaceholder: 'name@example.com', emailError: 'Enter a valid email.', remember: 'Remember me', notify: 'Notifications',
  cardTitle: 'Card on a surface', cardBody: 'Elevated content with a subtle border.', navHome: 'Home', navProjects: 'Projects', navSettings: 'Settings',
  tabOverview: 'Overview', tabActivity: 'Activity', tabFiles: 'Files', tableName: 'Name', tableStatus: 'Status', tableValue: 'Value', rowSelected: 'Selected row',
  previous: 'Previous', next: 'Next', success: 'Payment received.', warning: 'Storage almost full.', danger: 'The upload failed.', info: 'A new version is available.',
  chart: 'Monthly results', overlay: 'Overlay'
};

const pt = {
  title: 'Editor de temas', tabs: 'Seções do editor de temas', editor: 'Editor', palettes: 'Paletas', suggestions: 'Sugestões',
  copyAll: 'Copiar arquivo', copied: 'Copiado', copyFailed: 'Não foi possível copiar; selecione o código e copie à mão.', resetAll: 'Resetar arquivo', confirmReset: 'Descartar edições não copiadas?',
  template: 'Modelo oficial', templateConfirm: 'Trocar o código pelo modelo oficial?', noChanges: 'Sem alterações', changes: '{count} alterações', changeOne: '1 alteração',
  undo: 'Desfazer', code: 'theme.style', codeHint: 'Cole aqui o seu theme.style. Nada é enviado nem salvo: copie o resultado de volta para o seu projeto.',
  tokens: 'Cores', filter: 'Filtrar cores', theme: 'Tema', problems: '{count} problemas', problemOne: '1 problema', noProblems: 'Tema válido', lastValid: 'A lista e a prévia mostram a última versão válida enquanto o código tem problemas.',
  line: 'Linha {line}, coluna {column}', legacyTitle: 'Este arquivo é anterior ao contrato de cores', legacyBody: 'Ele usa os nomes antigos (--color-brand e outros). Migre para as 76 cores por tema: seus valores são mantidos, as cores novas são misturadas a partir deles, e nada muda até você aceitar.',
  migrate: 'Comparar migração', migrateApply: 'Usar o arquivo migrado', migrateCancel: 'Manter o original', migrateNotes: 'Observações', original: 'Original', migrated: 'Migrado',
  copyItem: 'Copiar {name}', resetItem: 'Resetar {name}', changed: 'alterado', depends: 'Depende de {list}', invalidValue: 'Use #RRGGBB, #RRGGBBAA, var(--palette-…) ou var(--color-…).',
  tooLarge: 'O arquivo passa de {size} caracteres.', fixFirst: 'Corrija os problemas do código primeiro.', value: 'Valor de {name}', picker: 'Escolher {name}',
  search: 'Buscar paletas', all: 'Todas', categoryNeutral: 'Neutras e minimalistas', categoryBlue: 'Azuis e profissionais', categoryGreen: 'Verdes e naturais', categoryPurple: 'Roxas e criativas',
  categoryWarm: 'Quentes e energéticas', categoryPastel: 'Pastéis e suaves', categoryDark: 'Escuras e sofisticadas', categoryVibrant: 'Expressivas e vibrantes',
  apply: 'Aplicar ao arquivo', includeFunctional: 'Trocar também as cores de estado (success, warning, danger, info)', functionalNote: 'As cores de estado ficam como estão, a menos que você marque isto.',
  showing: '{count} de {total} paletas', empty: 'Nenhuma paleta corresponde.', choose: 'Escolha uma paleta para comparar com o seu tema.', applied: '{count} cores alteradas no arquivo.', nothingApplied: 'O arquivo já tem essas cores.',
  fromTheme: 'Mais próximas do seu tema', fromThemeLead: 'Ordenadas pelo matiz da sua marca, seus neutros, a profundidade do seu tema escuro e as cores de gráfico, com contraste AA verificado. Nada sai desta página.',
  showAll: 'Ver todas as {count}', showTop: 'Ver as 5 primeiras', harmonize: 'Sua marca, rebalanceada', harmonizeBody: 'Mantém os matizes da sua marca e do acento e recalcula as demais cores pelo contraste.',
  fromColors: 'Começar com uma ou duas cores', fromColorsBody: 'A primeira cor guia a marca, a segunda o acento. A luminosidade é ajustada para o texto continuar legível.',
  firstColor: 'Cor da marca', secondColor: 'Cor de acento', useSecond: 'Usar uma segunda cor', generate: 'Gerar', tones: 'Tons da cor da marca', compare: 'Prévia',
  reasonBrandHue: 'Mesma família de matiz da marca ({degrees}° de diferença)', reasonBrandShift: 'O matiz da marca muda {degrees}°', reasonNeutralBrand: 'Marca neutra: os neutros pesam mais',
  reasonNeutralClose: 'Neutros próximos aos seus', reasonDarkDepth: 'Profundidade do escuro parecida', reasonContrastAA: 'Contraste AA nos pares críticos', reasonContrastWarn: '{count} pares abaixo de AA',
  preview: 'Prévia', light: 'Claro', dark: 'Escuro', before: 'Antes', after: 'Depois', contrast: 'Contraste', passes: 'passa', fails: 'abaixo de {required}:1',
  heading: 'Visão do trimestre', body: 'O texto principal fica sobre o fundo da página.', secondary: 'Texto secundário', tertiary: 'Texto terciário', muted: 'Texto discreto', disabledText: 'Texto desabilitado',
  link: 'Um link', primaryButton: 'Salvar', secondaryButton: 'Compartilhar', hover: 'Hover', active: 'Ativo', focus: 'Foco', disabled: 'Desabilitado',
  email: 'E-mail', emailPlaceholder: 'nome@exemplo.com', emailError: 'Informe um e-mail válido.', remember: 'Lembrar de mim', notify: 'Notificações',
  cardTitle: 'Card sobre uma superfície', cardBody: 'Conteúdo elevado com borda sutil.', navHome: 'Início', navProjects: 'Projetos', navSettings: 'Ajustes',
  tabOverview: 'Visão geral', tabActivity: 'Atividade', tabFiles: 'Arquivos', tableName: 'Nome', tableStatus: 'Status', tableValue: 'Valor', rowSelected: 'Linha selecionada',
  previous: 'Anterior', next: 'Próxima', success: 'Pagamento recebido.', warning: 'Armazenamento quase cheio.', danger: 'O envio falhou.', info: 'Há uma nova versão disponível.',
  chart: 'Resultados do mês', overlay: 'Sobreposição'
};

const es = {
  title: 'Editor de temas', tabs: 'Secciones del editor de temas', editor: 'Editor', palettes: 'Paletas', suggestions: 'Sugerencias',
  copyAll: 'Copiar archivo', copied: 'Copiado', copyFailed: 'No se pudo copiar; selecciona el código y cópialo a mano.', resetAll: 'Restablecer archivo', confirmReset: '¿Descartar ediciones no copiadas?',
  template: 'Plantilla oficial', templateConfirm: '¿Reemplazar el código por la plantilla oficial?', noChanges: 'Sin cambios', changes: '{count} cambios', changeOne: '1 cambio',
  undo: 'Deshacer', code: 'theme.style', codeHint: 'Pega aquí tu theme.style. Nada se envía ni se guarda: copia el resultado de vuelta a tu proyecto.',
  tokens: 'Colores', filter: 'Filtrar colores', theme: 'Tema', problems: '{count} problemas', problemOne: '1 problema', noProblems: 'Tema válido', lastValid: 'La lista y la vista previa muestran la última versión válida mientras el código tiene problemas.',
  line: 'Línea {line}, columna {column}', legacyTitle: 'Este archivo es anterior al contrato de colores', legacyBody: 'Usa los nombres antiguos (--color-brand y otros). Mígralo a los 76 colores por tema: tus valores se conservan, los colores nuevos se mezclan a partir de ellos y nada cambia hasta que aceptes.',
  migrate: 'Comparar migración', migrateApply: 'Usar el archivo migrado', migrateCancel: 'Conservar el original', migrateNotes: 'Notas', original: 'Original', migrated: 'Migrado',
  copyItem: 'Copiar {name}', resetItem: 'Restablecer {name}', changed: 'cambiado', depends: 'Depende de {list}', invalidValue: 'Usa #RRGGBB, #RRGGBBAA, var(--palette-…) o var(--color-…).',
  tooLarge: 'El archivo supera los {size} caracteres.', fixFirst: 'Corrige primero los problemas del código.', value: 'Valor de {name}', picker: 'Elegir {name}',
  search: 'Buscar paletas', all: 'Todas', categoryNeutral: 'Neutras y minimalistas', categoryBlue: 'Azules y profesionales', categoryGreen: 'Verdes y naturales', categoryPurple: 'Moradas y creativas',
  categoryWarm: 'Cálidas y enérgicas', categoryPastel: 'Pastel y suaves', categoryDark: 'Oscuras y sofisticadas', categoryVibrant: 'Expresivas y vibrantes',
  apply: 'Aplicar al archivo', includeFunctional: 'Reemplazar también los colores de estado (success, warning, danger, info)', functionalNote: 'Los colores de estado se mantienen salvo que marques esto.',
  showing: '{count} de {total} paletas', empty: 'Ninguna paleta coincide.', choose: 'Elige una paleta para compararla con tu tema.', applied: '{count} colores cambiados en el archivo.', nothingApplied: 'El archivo ya tiene estos colores.',
  fromTheme: 'Las más cercanas a tu tema', fromThemeLead: 'Ordenadas por el matiz de tu marca, tus neutros, la profundidad de tu tema oscuro y los colores de gráficos, con contraste AA comprobado. Nada sale de esta página.',
  showAll: 'Ver las {count}', showTop: 'Ver las 5 primeras', harmonize: 'Tu marca, reequilibrada', harmonizeBody: 'Mantiene los matices de tu marca y del acento y recalcula los demás colores por contraste.',
  fromColors: 'Empezar con uno o dos colores', fromColorsBody: 'El primer color guía la marca, el segundo el acento. La luminosidad se ajusta para que el texto siga legible.',
  firstColor: 'Color de marca', secondColor: 'Color de acento', useSecond: 'Usar un segundo color', generate: 'Generar', tones: 'Tonos del color de marca', compare: 'Vista previa',
  reasonBrandHue: 'Misma familia de matiz de marca ({degrees}° de diferencia)', reasonBrandShift: 'El matiz de la marca cambia {degrees}°', reasonNeutralBrand: 'Marca neutra: los neutros pesan más',
  reasonNeutralClose: 'Neutros cercanos a los tuyos', reasonDarkDepth: 'Profundidad oscura parecida', reasonContrastAA: 'Contraste AA en los pares críticos', reasonContrastWarn: '{count} pares por debajo de AA',
  preview: 'Vista previa', light: 'Claro', dark: 'Oscuro', before: 'Antes', after: 'Después', contrast: 'Contraste', passes: 'cumple', fails: 'por debajo de {required}:1',
  heading: 'Resumen trimestral', body: 'El texto principal va sobre el fondo de la página.', secondary: 'Texto secundario', tertiary: 'Texto terciario', muted: 'Texto atenuado', disabledText: 'Texto deshabilitado',
  link: 'Un enlace', primaryButton: 'Guardar', secondaryButton: 'Compartir', hover: 'Hover', active: 'Activo', focus: 'Foco', disabled: 'Deshabilitado',
  email: 'Correo', emailPlaceholder: 'nombre@ejemplo.com', emailError: 'Escribe un correo válido.', remember: 'Recordarme', notify: 'Notificaciones',
  cardTitle: 'Tarjeta sobre una superficie', cardBody: 'Contenido elevado con borde sutil.', navHome: 'Inicio', navProjects: 'Proyectos', navSettings: 'Ajustes',
  tabOverview: 'Resumen', tabActivity: 'Actividad', tabFiles: 'Archivos', tableName: 'Nombre', tableStatus: 'Estado', tableValue: 'Valor', rowSelected: 'Fila seleccionada',
  previous: 'Anterior', next: 'Siguiente', success: 'Pago recibido.', warning: 'Almacenamiento casi lleno.', danger: 'La subida falló.', info: 'Hay una nueva versión disponible.',
  chart: 'Resultados del mes', overlay: 'Superposición'
};

const zh = {
  title: '主题编辑器', tabs: '主题编辑器分区', editor: '编辑器', palettes: '调色板', suggestions: '建议',
  copyAll: '复制文件', copied: '已复制', copyFailed: '无法复制；请选中代码手动复制。', resetAll: '重置文件', confirmReset: '放弃未复制的修改？',
  template: '官方模板', templateConfirm: '用官方模板替换代码？', noChanges: '没有修改', changes: '{count} 处修改', changeOne: '1 处修改',
  undo: '撤销', code: 'theme.style', codeHint: '在这里粘贴你的 theme.style。不会发送或保存任何内容：把结果复制回你的项目。',
  tokens: '颜色', filter: '筛选颜色', theme: '主题', problems: '{count} 个问题', problemOne: '1 个问题', noProblems: '主题有效', lastValid: '代码有问题时，列表和预览显示最后一个有效版本。',
  line: '第 {line} 行，第 {column} 列', legacyTitle: '此文件早于颜色契约', legacyBody: '它使用旧名称（--color-brand 等）。迁移到每个主题 76 种颜色：保留你的值，新颜色由它们混合而来，接受之前不会有任何改变。',
  migrate: '对比迁移', migrateApply: '使用迁移后的文件', migrateCancel: '保留原文件', migrateNotes: '说明', original: '原文件', migrated: '迁移后',
  copyItem: '复制 {name}', resetItem: '重置 {name}', changed: '已修改', depends: '依赖 {list}', invalidValue: '请使用 #RRGGBB、#RRGGBBAA、var(--palette-…) 或 var(--color-…)。',
  tooLarge: '文件超过 {size} 个字符。', fixFirst: '请先修复代码中的问题。', value: '{name} 的值', picker: '选择 {name}',
  search: '搜索调色板', all: '全部', categoryNeutral: '中性与极简', categoryBlue: '蓝色与专业', categoryGreen: '绿色与自然', categoryPurple: '紫色与创意',
  categoryWarm: '暖色与活力', categoryPastel: '粉彩与柔和', categoryDark: '深色与精致', categoryVibrant: '鲜明与表现力',
  apply: '应用到文件', includeFunctional: '同时替换状态颜色（success、warning、danger、info）', functionalNote: '除非勾选此项，状态颜色保持不变。',
  showing: '{count} / {total} 个调色板', empty: '没有匹配的调色板。', choose: '选择一个调色板与你的主题对比。', applied: '文件中有 {count} 种颜色被修改。', nothingApplied: '文件已经是这些颜色。',
  fromTheme: '最接近你的主题', fromThemeLead: '按品牌色相、中性色、深色主题的深度和图表颜色排序，并检查 AA 对比度。任何内容都不会离开此页面。',
  showAll: '显示全部 {count} 个', showTop: '显示前 5 个', harmonize: '重新平衡你的品牌色', harmonizeBody: '保留品牌和强调色的色相，按对比度重新计算其他颜色。',
  fromColors: '从一两种颜色开始', fromColorsBody: '第一种颜色决定品牌色，第二种决定强调色。亮度会自动调整，保证文字可读。',
  firstColor: '品牌色', secondColor: '强调色', useSecond: '使用第二种颜色', generate: '生成', tones: '品牌色的色阶', compare: '预览',
  reasonBrandHue: '品牌色相相同（相差 {degrees}°）', reasonBrandShift: '品牌色相偏移 {degrees}°', reasonNeutralBrand: '品牌为中性色：以中性色为主',
  reasonNeutralClose: '中性色与你的接近', reasonDarkDepth: '深色深度相近', reasonContrastAA: '关键配对达到 AA 对比度', reasonContrastWarn: '{count} 组配对低于 AA',
  preview: '预览', light: '浅色', dark: '深色', before: '之前', after: '之后', contrast: '对比度', passes: '通过', fails: '低于 {required}:1',
  heading: '季度概览', body: '主要文字位于页面背景上。', secondary: '次要文字', tertiary: '第三级文字', muted: '弱化文字', disabledText: '禁用文字',
  link: '一个链接', primaryButton: '保存', secondaryButton: '分享', hover: '悬停', active: '按下', focus: '焦点', disabled: '禁用',
  email: '邮箱', emailPlaceholder: 'name@example.com', emailError: '请输入有效的邮箱。', remember: '记住我', notify: '通知',
  cardTitle: '表面上的卡片', cardBody: '带细边框的浮起内容。', navHome: '首页', navProjects: '项目', navSettings: '设置',
  tabOverview: '概览', tabActivity: '动态', tabFiles: '文件', tableName: '名称', tableStatus: '状态', tableValue: '数值', rowSelected: '选中的行',
  previous: '上一页', next: '下一页', success: '已收到付款。', warning: '存储空间快满了。', danger: '上传失败。', info: '有新版本可用。',
  chart: '月度结果', overlay: '遮罩'
};

export const dictionaries = Object.freeze({ en, pt, es, zh });

/** @param {string} [language] a BCP 47 tag like pt-BR @returns {(key: keyof typeof en, values?: Record<string, string | number>) => string} */
export function translator(language = 'en') {
  const dictionary = dictionaries[String(language).slice(0, 2).toLowerCase()] ?? en;
  return (key, values = {}) => Object.entries(values).reduce((text, [name, value]) => text.replaceAll(`{${name}}`, String(value)), dictionary[key] ?? en[key] ?? key);
}
