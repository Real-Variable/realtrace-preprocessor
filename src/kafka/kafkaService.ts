import { Consumer, Kafka, Producer, RecordMetadata, Partitioners,ProducerRecord, Admin } from 'kafkajs';
import { KafkaMessageSend } from './interface';
import FileUploadService from '../services/fileUploads.service';
import { today } from '../utils/util';
import { HttpException } from '../exceptions/HttpException';
import PurchaseOrderValidtion from '../validations/purchaseOrderValidations';
import xlsx from 'xlsx';

require('dotenv').config();
const bulkTopicName = process.env.BULK_UPLOAD_TOPIC;

// const externalKafka = new Kafka({ clientId: 'shipment-booking', brokers: ['localhost:9092'] });
// const externalProducer = externalKafka.producer();

// externalProducer.connect();

// export const KafkaProducerUtil = {
//   send: async ({ topic, messages }) => {
//     return externalProducer.send({ topic, messages });
//   },
// };

class KafkaService {
  private kafka: Kafka;
  private producer: Producer;
  private poBulkUploadConsumer: Consumer;
  private admin: Admin;
  public fileUploadService = new FileUploadService();
  public purchaseOrderValidtion = new PurchaseOrderValidtion();

  constructor() {
    this.kafka = new Kafka({
      clientId: process.env.KAFKA_CLIENT_ID,
      brokers: [`${process.env.KAFKA_HOST}:${process.env.KAFKA_PORT}`],
    });
    this.producer = this.kafka.producer({ createPartitioner: Partitioners.LegacyPartitioner });
    this.poBulkUploadConsumer = this.kafka.consumer({ groupId: process.env.KAFKA_GROUP_ID }); //then create the group id of consumer(bulk upload consumer)
    this.admin = this.kafka.admin();
  }
  public start: () => Promise<void> = async () => {
    await this.connect();
    this.subcribePoBulkUpload(bulkTopicName);
    this.bindPoBulkUploadTopicToConsumer();
    console.log('kafka clientId', process.env.KAFKA_CLIENT_ID);
    console.log('kafkaHost', process.env.KAFKA_HOST);
    console.log('kafkaPort', process.env.KAFKA_PORT);
  };
  async connect(): Promise<void> {
    await this.producer
      .connect()
      .then(() => {
        console.log('kafka Producer connected');
      })
      .catch(e => {
        throw new Error('Could not connect producer');
      });
    await this.poBulkUploadConsumer
      .connect()
      .then(() => {
        console.log('Po Bulk Consumer connected');
      })
      .catch(e => {
        throw new Error('Could not connect bulk consumer');
      });
      await this.admin.connect();
  }
  async disconnect(): Promise<void> {
    await this.producer.disconnect();
    await this.poBulkUploadConsumer.disconnect().then(() => { console.log('kafka consumer disconnected') }).catch((e) => { throw new Error("Could not disconnect kafka") }); // disconnect the consumer
    await this.admin.disconnect()

  }
  async subcribePoBulkUpload(topic: string): Promise<void> {
    await this.poBulkUploadConsumer.subscribe({ topic });
  }
  async send(message: KafkaMessageSend) {
    //send msgs
    if (!this.producer) {
      console.log('There is no producer, unable to send message.');
      throw new Error('no producer');
  }
    const record: ProducerRecord = {
      topic: message.topic ? message.topic : '',
      messages: message.messages,
    };
    await this.producer.connect();
    await this.producer.send(record);
  }

  bindPoBulkUploadTopicToConsumer(): void {
    this.poBulkUploadConsumer.run({
      eachMessage: async ({ topic, partition, message }) => {
        console.log('msg final', message);
        try {
          if (message != undefined && message != null && message.value !== undefined && message.value !== null && message.value.toString() !== undefined && message.value.toString() !== null) {
            console.log("message", message)
            const parsedMessage = JSON.parse(message.value.toString());
            console.log("parsedMessage", parsedMessage)

            // this.poBulkUploadConsumer.process_kafka_message(parsedMessage);
        } else {
            throw 'Error';
          }
        } catch (e) {
          console.log(`Error for message ${topic}: ${e}`);
          return;
        }
      },
    });
  }
}
export default KafkaService;
