const mongoose = require('mongoose');
const Service = require('./src/models/Service');
const Category = require('./src/models/Category');
require('dotenv').config();

mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/urban_company_clone', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

async function updateServiceImages() {
  const services = await Service.find().populate('category');
  
  for (let svc of services) {
    if (!svc.image || svc.image === '') {
      let catName = svc.category ? svc.category.name.toLowerCase() : '';
      let svcName = svc.name.toLowerCase();
      
      let imageUrl = '/uploads/services/cleaning.png'; // default fallback
      if (catName.includes('women') || catName.includes('spa') || svcName.includes('facial') || svcName.includes('massage')) {
        imageUrl = '/uploads/services/salon_women.png';
      } else if (catName.includes('ac ') || svcName.includes('repair')) {
        imageUrl = '/uploads/services/ac_service.png';
      } else if (catName.includes('clean') || catName.includes('pest')) {
        imageUrl = '/uploads/services/cleaning.png';
      }
      
      svc.image = imageUrl;
      await svc.save();
    }
  }
  console.log('Services updated successfully!');
  mongoose.connection.close();
}

updateServiceImages();
