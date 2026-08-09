import {
    Document,
    Packer,
    Paragraph,
    TextRun,
    Table,
    TableRow,
    TableCell,
    AlignmentType,
    HeadingLevel,
    BorderStyle,
    WidthType,
} from 'docx';

/**
 * Genera el documento Word (.docx) a partir de los datos del usuario, sus mascotas y publicaciones.
 * Esta función está diseñada para ser completamente modular y reutilizable desde cualquier controlador,
 * gancho o tarea en segundo plano.
 * 
 * @param {Object} user - Datos del usuario (username, email, bio)
 * @param {Array} pets - Lista de mascotas con sus contadores de posts adjuntos y descripciones
 * @param {number} totalPostsCount - Cantidad total de publicaciones hechas por el usuario
 * @param {number} totalLikesCount - Cantidad de likes acumulados por todas las publicaciones
 * @param {Array} postsHistory - Historial de publicaciones del usuario
 * @returns {Promise<Buffer>} - Buffer binario con los datos del documento Word
 */
export const generateUserReport = async (
    user,
    pets = [],
    totalPostsCount = 0,
    totalLikesCount = 0,
    postsHistory = []
) => {
    const currentDateTime = new Date().toLocaleString('es-ES', {
        dateStyle: 'long',
        timeStyle: 'medium',
    });

    const cellBorders = {
        top: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
        bottom: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
        left: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
        right: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
    };

    const headerBorders = {
        top: { style: BorderStyle.SINGLE, size: 8, color: '1E3A8A' },
        bottom: { style: BorderStyle.SINGLE, size: 8, color: '1E3A8A' },
        left: { style: BorderStyle.SINGLE, size: 8, color: '1E3A8A' },
        right: { style: BorderStyle.SINGLE, size: 8, color: '1E3A8A' },
    };

    // ─── Tabla 1: Detalle de Mascotas ──────────────────────────────────────────
    const petTableRows = [
        // Fila cabecera
        new TableRow({
            children: [
                new TableCell({
                    children: [
                        new Paragraph({
                            children: [new TextRun({ text: 'Mascota', bold: true, color: 'FFFFFF', font: 'Segoe UI' })],
                            alignment: AlignmentType.CENTER,
                            spacing: { before: 0, after: 60 },
                        }),
                    ],
                    shading: { fill: '2B6CB0' },
                    borders: headerBorders,
                    width: { size: 15, type: WidthType.PERCENTAGE },
                }),
                new TableCell({
                    children: [
                        new Paragraph({
                            children: [new TextRun({ text: 'Especie', bold: true, color: 'FFFFFF', font: 'Segoe UI' })],
                            alignment: AlignmentType.CENTER,
                            spacing: { before: 0, after: 60 },
                        }),
                    ],
                    shading: { fill: '2B6CB0' },
                    borders: headerBorders,
                    width: { size: 15, type: WidthType.PERCENTAGE },
                }),
                new TableCell({
                    children: [
                        new Paragraph({
                            children: [new TextRun({ text: 'Raza', bold: true, color: 'FFFFFF', font: 'Segoe UI' })],
                            alignment: AlignmentType.CENTER,
                            spacing: { before: 0, after: 60 },
                        }),
                    ],
                    shading: { fill: '2B6CB0' },
                    borders: headerBorders,
                    width: { size: 15, type: WidthType.PERCENTAGE },
                }),
                new TableCell({
                    children: [
                        new Paragraph({
                            children: [new TextRun({ text: 'Descripción', bold: true, color: 'FFFFFF', font: 'Segoe UI' })],
                            alignment: AlignmentType.CENTER,
                            spacing: { before: 0, after: 60 },
                        }),
                    ],
                    shading: { fill: '2B6CB0' },
                    borders: headerBorders,
                    width: { size: 35, type: WidthType.PERCENTAGE },
                }),
                new TableCell({
                    children: [
                        new Paragraph({
                            children: [new TextRun({ text: 'Edad', bold: true, color: 'FFFFFF', font: 'Segoe UI' })],
                            alignment: AlignmentType.CENTER,
                            spacing: { before: 0, after: 60 },
                        }),
                    ],
                    shading: { fill: '2B6CB0' },
                    borders: headerBorders,
                    width: { size: 10, type: WidthType.PERCENTAGE },
                }),
                new TableCell({
                    children: [
                        new Paragraph({
                            children: [new TextRun({ text: 'Publicaciones', bold: true, color: 'FFFFFF', font: 'Segoe UI' })],
                            alignment: AlignmentType.CENTER,
                            spacing: { before: 0, after: 60 },
                        }),
                    ],
                    shading: { fill: '2B6CB0' },
                    borders: headerBorders,
                    width: { size: 10, type: WidthType.PERCENTAGE },
                }),
            ],
        }),
    ];

    // Agregar filas de mascotas
    pets.forEach((pet) => {
        petTableRows.push(
            new TableRow({
                children: [
                    new TableCell({
                        children: [
                            new Paragraph({
                                children: [
                                    new TextRun({ text: pet.name, bold: true, font: 'Segoe UI', color: '1A202C' }),
                                ],
                                spacing: { before: 0, after: 60 },
                            }),
                        ],
                        borders: cellBorders,
                        width: { size: 15, type: WidthType.PERCENTAGE },
                    }),
                    new TableCell({
                        children: [
                            new Paragraph({
                                children: [
                                    new TextRun({
                                        text: `${pet.speciesEmoji} ${pet.species.charAt(0).toUpperCase() + pet.species.slice(1)}`,
                                        font: 'Segoe UI',
                                    }),
                                ],
                                spacing: { before: 0, after: 60 },
                            }),
                        ],
                        borders: cellBorders,
                        width: { size: 15, type: WidthType.PERCENTAGE },
                    }),
                    new TableCell({
                        children: [
                            new Paragraph({
                                children: [new TextRun({ text: pet.breed || 'Mixta / Sin especificar', font: 'Segoe UI' })],
                                spacing: { before: 0, after: 60 },
                            }),
                        ],
                        borders: cellBorders,
                        width: { size: 15, type: WidthType.PERCENTAGE },
                    }),
                    new TableCell({
                        children: [
                            new Paragraph({
                                children: [
                                    new TextRun({
                                        text: pet.description || 'Sin descripción registrada.',
                                        font: 'Segoe UI',
                                        size: 20,
                                        italic: !pet.description,
                                        color: pet.description ? '1A202C' : '718096',
                                    })
                                ],
                                spacing: { before: 0, after: 60 },
                            }),
                        ],
                        borders: cellBorders,
                        width: { size: 35, type: WidthType.PERCENTAGE },
                    }),
                    new TableCell({
                        children: [
                            new Paragraph({
                                children: [
                                    new TextRun({
                                        text: pet.age !== null && pet.age !== undefined ? `${pet.age} años` : 'No especificada',
                                        font: 'Segoe UI',
                                    }),
                                ],
                                alignment: AlignmentType.CENTER,
                                spacing: { before: 0, after: 60 },
                            }),
                        ],
                        borders: cellBorders,
                        width: { size: 10, type: WidthType.PERCENTAGE },
                    }),
                    new TableCell({
                        children: [
                            new Paragraph({
                                children: [new TextRun({ text: (pet.postCount || 0).toString(), font: 'Segoe UI' })],
                                alignment: AlignmentType.CENTER,
                                spacing: { before: 0, after: 60 },
                            }),
                        ],
                        borders: cellBorders,
                        width: { size: 10, type: WidthType.PERCENTAGE },
                    }),
                ],
            })
        );
    });

    // ─── Tabla 2: Historial de Publicaciones ────────────────────────────────────
    const postTableRows = [
        // Fila cabecera
        new TableRow({
            children: [
                new TableCell({
                    children: [
                        new Paragraph({
                            children: [new TextRun({ text: 'Contenido', bold: true, color: 'FFFFFF', font: 'Segoe UI' })],
                            alignment: AlignmentType.CENTER,
                            spacing: { before: 0, after: 60 },
                        }),
                    ],
                    shading: { fill: '2B6CB0' },
                    borders: headerBorders,
                    width: { size: 60, type: WidthType.PERCENTAGE }
                }),
                new TableCell({
                    children: [
                        new Paragraph({
                            children: [new TextRun({ text: 'Likes', bold: true, color: 'FFFFFF', font: 'Segoe UI' })],
                            alignment: AlignmentType.CENTER,
                            spacing: { before: 0, after: 60 },
                        }),
                    ],
                    shading: { fill: '2B6CB0' },
                    borders: headerBorders,
                    width: { size: 20, type: WidthType.PERCENTAGE }
                }),
                new TableCell({
                    children: [
                        new Paragraph({
                            children: [new TextRun({ text: 'Imagen', bold: true, color: 'FFFFFF', font: 'Segoe UI' })],
                            alignment: AlignmentType.CENTER,
                            spacing: { before: 0, after: 60 },
                        }),
                    ],
                    shading: { fill: '2B6CB0' },
                    borders: headerBorders,
                    width: { size: 20, type: WidthType.PERCENTAGE }
                }),
            ],
        }),
    ];

    postsHistory.forEach((post) => {
        postTableRows.push(
            new TableRow({
                children: [
                    new TableCell({
                        children: [
                            new Paragraph({
                                children: [new TextRun({ text: post.content, font: 'Segoe UI', color: '1A202C' })],
                                spacing: { before: 0, after: 60 },
                            }),
                        ],
                        borders: cellBorders,
                        width: { size: 60, type: WidthType.PERCENTAGE },
                    }),
                    new TableCell({
                        children: [
                            new Paragraph({
                                children: [new TextRun({ text: post.likesCount.toString(), font: 'Segoe UI' })],
                                alignment: AlignmentType.CENTER,
                                spacing: { before: 0, after: 60 },
                            }),
                        ],
                        borders: cellBorders,
                        width: { size: 20, type: WidthType.PERCENTAGE },
                    }),
                    new TableCell({
                        children: [
                            new Paragraph({
                                children: [new TextRun({ text: post.hasImage ? 'Sí' : 'No', font: 'Segoe UI' })],
                                alignment: AlignmentType.CENTER,
                                spacing: { before: 0, after: 60 },
                            }),
                        ],
                        borders: cellBorders,
                        width: { size: 20, type: WidthType.PERCENTAGE },
                    }),
                ],
            })
        );
    });

    const doc = new Document({
        sections: [
            {
                properties: {},
                children: [
                    // Banner Título Principal
                    new Paragraph({
                        children: [
                            new TextRun({
                                text: 'PAWSOCIAL 🐾',
                                size: 36,
                                bold: true,
                                color: '2B6CB0',
                                font: 'Segoe UI',
                            }),
                        ],
                        alignment: AlignmentType.CENTER,
                        spacing: { after: 100 },
                    }),
                    new Paragraph({
                        children: [
                            new TextRun({
                                text: 'REPORTE RESUMIDO DE ACTIVIDAD DE USUARIO',
                                size: 24,
                                bold: true,
                                color: '4A5568',
                                font: 'Segoe UI',
                            }),
                        ],
                        alignment: AlignmentType.CENTER,
                        spacing: { after: 300 },
                    }),

                    // Fecha y hora
                    new Paragraph({
                        children: [
                            new TextRun({
                                text: `Generado el: ${currentDateTime}`,
                                italic: true,
                                size: 20,
                                color: '718096',
                                font: 'Segoe UI',
                            }),
                        ],
                        alignment: AlignmentType.RIGHT,
                        spacing: { after: 400 },
                    }),

                    // Título de Sección: Datos del Usuario
                    new Paragraph({
                        heading: HeadingLevel.HEADING_2,
                        children: [
                            new TextRun({
                                text: 'Información del Usuario',
                                size: 24,
                                bold: true,
                                color: '1A365D',
                                font: 'Segoe UI',
                            }),
                        ],
                        spacing: { after: 150, before: 200 },
                    }),

                    // Campos de datos de usuario
                    new Paragraph({
                        children: [
                            new TextRun({ text: '• Nombre de usuario: ', bold: true, size: 22, font: 'Segoe UI', color: '2D3748' }),
                            new TextRun({ text: user.username, size: 22, font: 'Segoe UI' }),
                        ],
                        spacing: { after: 80 },
                    }),
                    new Paragraph({
                        children: [
                            new TextRun({ text: '• Correo electrónico: ', bold: true, size: 22, font: 'Segoe UI', color: '2D3748' }),
                            new TextRun({ text: user.email, size: 22, font: 'Segoe UI' }),
                        ],
                        spacing: { after: 80 },
                    }),
                    new Paragraph({
                        children: [
                            new TextRun({ text: '• Biografía: ', bold: true, size: 22, font: 'Segoe UI', color: '2D3748' }),
                            new TextRun({ text: user.bio || 'Sin biografía registrada.', size: 22, font: 'Segoe UI' }),
                        ],
                        spacing: { after: 300 },
                    }),

                    // Título de Sección: Estadísticas
                    new Paragraph({
                        heading: HeadingLevel.HEADING_2,
                        children: [
                            new TextRun({
                                text: 'Estadísticas Generales',
                                size: 24,
                                bold: true,
                                color: '1A365D',
                                font: 'Segoe UI',
                            }),
                        ],
                        spacing: { after: 150, before: 150 },
                    }),
                    new Paragraph({
                        children: [
                            new TextRun({ text: '• Mascotas registradas: ', bold: true, size: 22, font: 'Segoe UI', color: '2D3748' }),
                            new TextRun({ text: pets.length.toString(), size: 22, font: 'Segoe UI' }),
                        ],
                        spacing: { after: 80 },
                    }),
                    new Paragraph({
                        children: [
                            new TextRun({ text: '• Publicaciones realizadas: ', bold: true, size: 22, font: 'Segoe UI', color: '2D3748' }),
                            new TextRun({ text: totalPostsCount.toString(), size: 22, font: 'Segoe UI' }),
                        ],
                        spacing: { after: 80 },
                    }),
                    new Paragraph({
                        children: [
                            new TextRun({ text: '• Total de likes recibidos: ', bold: true, size: 22, font: 'Segoe UI', color: '2D3748' }),
                            new TextRun({ text: totalLikesCount.toString(), size: 22, font: 'Segoe UI' }),
                        ],
                        spacing: { after: 300 },
                    }),

                    // Título de Sección: Mascotas
                    new Paragraph({
                        heading: HeadingLevel.HEADING_2,
                        children: [
                            new TextRun({
                                text: 'Detalle de Mascotas',
                                size: 24,
                                bold: true,
                                color: '1A365D',
                                font: 'Segoe UI',
                            }),
                        ],
                        spacing: { after: 200, before: 150 },
                    }),

                    // Condicional si no hay mascotas, o tabla si las hay
                    ...(pets.length === 0
                        ? [
                            new Paragraph({
                                children: [
                                    new TextRun({
                                        text: 'El usuario no tiene ninguna mascota registrada actualmente en su perfil.',
                                        italic: true,
                                        size: 22,
                                        color: '718096',
                                        font: 'Segoe UI',
                                    }),
                                ],
                            }),
                        ]
                        : [
                            new Table({
                                width: {
                                    size: 100,
                                    type: WidthType.PERCENTAGE,
                                },
                                rows: petTableRows,
                            }),
                        ]),

                    // Título de Sección: Historial de Publicaciones
                    new Paragraph({
                        heading: HeadingLevel.HEADING_2,
                        children: [
                            new TextRun({
                                text: 'Historial de publicaciones',
                                size: 24,
                                bold: true,
                                color: '1A365D',
                                font: 'Segoe UI',
                            }),
                        ],
                        spacing: { after: 200, before: 300 },
                    }),

                    // Condicional si no hay publicaciones o tabla si las hay
                    ...(postsHistory.length === 0
                        ? [
                            new Paragraph({
                                children: [
                                    new TextRun({
                                        text: 'El usuario no ha realizado ninguna publicación actualmente.',
                                        italic: true,
                                        size: 22,
                                        color: '718096',
                                        font: 'Segoe UI',
                                    }),
                                ],
                            }),
                        ]
                        : [
                            new Table({
                                width: {
                                    size: 100,
                                    type: WidthType.PERCENTAGE,
                                },
                                rows: postTableRows,
                            }),
                        ]),
                ],
            },
        ],
    });

    return Packer.toBuffer(doc);
};
