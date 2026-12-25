# Conferência local, sem envio de mídia

Use uma pasta de trabalho com arquivos locais. Nos exemplos, troque os nomes
pelos caminhos reais. Use uma saída nova a cada tentativa. `-n` impede sobrescrita.
Requer [FFmpeg](https://ffmpeg.org/ffmpeg.html) e [ffprobe](https://ffmpeg.org/ffprobe.html).

## Comparar a atuação

Use duas tomadas alinhadas no mesmo instante inicial e a mesma voz aprovada.
Confira primeiro se ambas cobrem toda a fala. O comparativo termina na menor
duração. A fica à esquerda, B à direita. Este arquivo serve apenas para decidir.

```sh
ffmpeg -v error -n -i "A.mp4" -i "B.mp4" -i "voz.wav" -filter_complex "[0:v]setpts=PTS-STARTPTS,scale=640:360:force_original_aspect_ratio=decrease,pad=640:360:(ow-iw)/2:(oh-ih)/2,setsar=1[a];[1:v]setpts=PTS-STARTPTS,scale=640:360:force_original_aspect_ratio=decrease,pad=640:360:(ow-iw)/2:(oh-ih)/2,setsar=1[b];[a][b]hstack=shortest=1[v]" -map "[v]" -map 2:a:0 -shortest -c:v libx264 -pix_fmt yuv420p -c:a aac "AB.mp4"
```

## Recortar para uma edição

Exemplo com fonte e destino constantes a 24 fps e faixa sonora já na edição.
A entrada é o quadro 24 e a saída exclusiva é o 72, contando do zero.
Resultado esperado de 48 quadros, dois segundos, sem áudio nem fades.
Decodifique para cortar fora de quadros-chave. Se a fonte variar em fps,
converta para a cadência do projeto **antes** de numerar os quadros.
Se precisar da fala no arquivo, recorte a faixa original no mesmo intervalo
de tempo e confira se a primeira e a última sílaba continuam inteiras.

```sh
ffmpeg -v error -n -i "A.mp4" -vf "trim=start_frame=24:end_frame=72,setpts=PTS-STARTPTS" -an -c:v libx264 -pix_fmt yuv420p "trecho.mp4"
```

## Conferir qualquer saída

```sh
ffprobe -v error -count_frames -show_entries stream=codec_type,codec_name,width,height,r_frame_rate,avg_frame_rate,start_time,duration,nb_read_frames:format=duration -of json "trecho.mp4"
ffmpeg -v error -xerror -i "trecho.mp4" -map 0:v:0 -map "0:a?" -f null -
```

Exija saída sem erro e uma faixa de vídeo com quadros lidos. Compare
`nb_read_frames` com saída menos entrada e confira dimensões, fps, início,
duração de cada faixa e presença de áudio conforme o pedido. Uma média de
fps sozinha não prova cadência constante. Se houver dúvida, examine os tempos
quadro a quadro no editor. Veja e ouça as duas emendas no destino.
