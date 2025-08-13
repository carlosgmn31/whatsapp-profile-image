"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Upload, Download, ImageIcon } from "lucide-react"

export default function WhatsAppProfileResizer() {
  const [originalImage, setOriginalImage] = useState<string | null>(null)
  const [resizedImage, setResizedImage] = useState<string | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      const imageUrl = e.target?.result as string
      setOriginalImage(imageUrl)
      processImage(imageUrl)
    }
    reader.readAsDataURL(file)
  }

  const processImage = (imageUrl: string) => {
    setIsProcessing(true)

    const img = new Image()
    img.crossOrigin = "anonymous"
    img.onload = () => {
      const canvas = canvasRef.current
      if (!canvas) return

      const ctx = canvas.getContext("2d")
      if (!ctx) return

      // Determinar o menor lado para fazer crop quadrado
      const minSide = Math.min(img.width, img.height)

      // Definir tamanho do canvas igual ao menor lado (mantém qualidade)
      canvas.width = minSide
      canvas.height = minSide

      // Calcular posição para centralizar o crop
      const cropX = (img.width - minSide) / 2
      const cropY = (img.height - minSide) / 2

      // Fazer crop quadrado centralizado mantendo qualidade original
      ctx.drawImage(
        img,
        cropX,
        cropY,
        minSide,
        minSide, // área de origem (crop)
        0,
        0,
        minSide,
        minSide, // área de destino (canvas inteiro)
      )

      // Converter para base64 com alta qualidade
      const resizedDataUrl = canvas.toDataURL("image/jpeg", 0.95)
      setResizedImage(resizedDataUrl)
      setIsProcessing(false)
    }
    img.src = imageUrl
  }

  const downloadImage = () => {
    if (!resizedImage) return

    const link = document.createElement("a")
    link.download = "perfil-whatsapp.jpg"
    link.href = resizedImage
    link.click()
  }

  const resetImages = () => {
    setOriginalImage(null)
    setResizedImage(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  return (
    <div className="min-h-screen bg-green-50 p-4">
      <div className="max-w-2xl mx-auto">
        {/* Cabeçalho */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-green-800 mb-4">📱 Foto para WhatsApp</h1>
          <p className="text-xl text-green-700 leading-relaxed">
            Ajuste sua foto para o tamanho perfeito do perfil do WhatsApp
          </p>
        </div>

        {/* Área de upload */}
        {!originalImage && (
          <Card className="p-8 border-2 border-dashed border-green-300 bg-white">
            <div className="text-center">
              <ImageIcon className="mx-auto h-16 w-16 text-green-600 mb-4" />
              <h2 className="text-2xl font-semibold text-green-800 mb-4">Escolha sua foto</h2>
              <p className="text-lg text-green-700 mb-6">
                Clique no botão abaixo para selecionar uma foto do seu celular ou computador
              </p>
              <Button
                onClick={() => fileInputRef.current?.click()}
                className="bg-green-600 hover:bg-green-700 text-white text-xl px-8 py-4 h-auto"
                size="lg"
              >
                <Upload className="mr-3 h-6 w-6" />
                Escolher Foto
              </Button>
              <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
            </div>
          </Card>
        )}

        {/* Processamento */}
        {isProcessing && (
          <Card className="p-8 bg-white text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
            <p className="text-xl text-green-700">Ajustando sua foto...</p>
          </Card>
        )}

        {/* Resultado */}
        {originalImage && resizedImage && !isProcessing && (
          <div className="space-y-6">
            <Card className="p-6 bg-white">
              <h2 className="text-2xl font-semibold text-green-800 mb-6 text-center">✅ Sua foto está pronta!</h2>

              <div className="grid md:grid-cols-2 gap-6">
                {/* Foto original */}
                <div className="text-center">
                  <h3 className="text-lg font-medium text-green-700 mb-3">Foto Original</h3>
                  <div className="bg-gray-100 p-4 rounded-lg">
                    <img
                      src={originalImage || "/placeholder.svg"}
                      alt="Foto original"
                      className="max-w-full max-h-48 mx-auto rounded"
                    />
                  </div>
                </div>

                {/* Foto ajustada */}
                <div className="text-center">
                  <h3 className="text-lg font-medium text-green-700 mb-3">Foto para WhatsApp</h3>
                  <div className="bg-gray-100 p-4 rounded-lg">
                    <img
                      src={resizedImage || "/placeholder.svg"}
                      alt="Foto ajustada para WhatsApp"
                      className="w-48 h-48 mx-auto rounded border-2 border-green-300"
                    />
                  </div>
                  <p className="text-sm text-green-600 mt-2">Formato quadrado - Qualidade original preservada</p>
                </div>
              </div>

              {/* Botões de ação */}
              <div className="flex flex-col sm:flex-row gap-4 mt-8 justify-center">
                <Button
                  onClick={downloadImage}
                  className="bg-green-600 hover:bg-green-700 text-white text-xl px-8 py-4 h-auto"
                  size="lg"
                >
                  <Download className="mr-3 h-6 w-6" />
                  Baixar Foto
                </Button>

                <Button
                  onClick={resetImages}
                  variant="outline"
                  className="border-green-600 text-green-600 hover:bg-green-50 text-xl px-8 py-4 h-auto bg-transparent"
                  size="lg"
                >
                  Escolher Outra Foto
                </Button>
              </div>
            </Card>

            {/* Instruções */}
            <Card className="p-6 bg-green-100 border-green-300">
              <h3 className="text-xl font-semibold text-green-800 mb-4">📋 Como usar no WhatsApp:</h3>
              <ol className="text-lg text-green-700 space-y-2 list-decimal list-inside">
                <li>Clique em "Baixar Foto" acima</li>
                <li>Abra o WhatsApp no seu celular</li>
                <li>Vá em Configurações → Perfil</li>
                <li>Toque na foto do perfil</li>
                <li>Escolha "Galeria" e selecione a foto baixada</li>
                <li>Pronto! Sua foto estará no tamanho perfeito</li>
              </ol>
            </Card>
          </div>
        )}

        {/* Canvas oculto para processamento */}
        <canvas ref={canvasRef} className="hidden" />
      </div>
    </div>
  )
}
