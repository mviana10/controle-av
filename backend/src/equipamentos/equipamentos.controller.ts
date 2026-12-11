import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
  Req,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { EquipamentosService } from './equipamentos.service';
import { CriarEquipamentoDto, AtualizarEquipamentoDto } from './dto';

@Controller('equipamentos')
export class EquipamentosController {
  constructor(private readonly service: EquipamentosService) {}

  // Upload de foto — chamado antes do cadastro; retorna a URL a salvar em fotoUrl
  @Post('upload-foto')
  @UseInterceptors(
    FileInterceptor('foto', {
      storage: diskStorage({
        destination: './uploads',
        filename: (_req, file, cb) => {
          const sufixo = Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(null, `equip-${sufixo}${extname(file.originalname)}`);
        },
      }),
      limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
      fileFilter: (_req, file, cb) => {
        if (!file.mimetype.match(/\/(jpg|jpeg|png|webp)$/)) {
          return cb(new Error('Apenas imagens JPG, PNG ou WEBP são permitidas'), false);
        }
        cb(null, true);
      },
    }),
  )
  uploadFoto(@UploadedFile() file: Express.Multer.File) {
    return { url: `/uploads/${file.filename}` };
  }

  @Get()
  listar(
    @Query('categoriaId') categoriaId?: string,
    @Query('status') status?: string,
    @Query('busca') busca?: string,
  ) {
    return this.service.listar({
      categoriaId: categoriaId ? Number(categoriaId) : undefined,
      status,
      busca,
    });
  }

  @Get('indicadores')
  indicadores() {
    return this.service.indicadores();
  }

  // Rota principal do leitor de código de barras — GET /api/equipamentos/scan/:codigo
  @Get('scan/:codigo')
  buscarPorCodigo(@Param('codigo') codigo: string) {
    return this.service.buscarPorCodigo(codigo);
  }

  @Get(':id')
  buscarPorId(@Param('id') id: string) {
    return this.service.buscarPorId(Number(id));
  }

  @Post()
  criar(@Body() dto: CriarEquipamentoDto) {
    return this.service.criar(dto);
  }

  @Patch(':id')
  atualizar(@Param('id') id: string, @Body() dto: AtualizarEquipamentoDto, @Req() req: any) {
    return this.service.atualizar(Number(id), dto, req.user.sub);
  }
}
