<template>
  <div class="image-upload">
    <input
      type="file"
      accept="image/*"
      class="file-input"
      @change="handleFileChange"
    >
    <button class="upload-button" @click="uploadImage">上传图片</button>
    <div v-if="uploadStatus" class="status-message">
      {{ uploadStatus }}
    </div>
  </div>
</template>

<script>
import axios from 'axios'

export default {
  data() {
    return {
      selectedFile: null,
      uploadStatus: ''
    }
  },
  methods: {
    handleFileChange(event) {
      this.selectedFile = event.target.files[0]
      this.uploadStatus = ''
    },
    async uploadImage() {
      if (!this.selectedFile) {
        this.uploadStatus = '请选择要上传的图片'
        return
      }

      const formData = new FormData()
      formData.append('file', this.selectedFile)

      try {
        const response = await axios.post(
          'http://localhost:8089/api/reception/images/upload', formData, {headers: {'Content-Type': 'multipart/form-data'}}
        )

        this.uploadStatus = `上传成功！图片ID: ${response.data}`
        this.selectedFile = null // 清空已选文件
      } catch (error) {
        this.uploadStatus = '上传失败: ' + (error.response?.data || error.message)
      }
    }
  }

}
</script>

<style scoped>
.image-upload {
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-width: 400px;
  margin: 20px auto;
}

.file-input {
  padding: 8px;
  border: 1px solid #ccc;
  border-radius: 4px;
}

.upload-button {
  padding: 10px 15px;
  background-color: #4CAF50;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.upload-button:hover {
  background-color: #45a049;
}

.status-message {
  margin-top: 10px;
  padding: 8px;
  border-radius: 4px;
  background-color: #f8f8f8;
}
</style>
