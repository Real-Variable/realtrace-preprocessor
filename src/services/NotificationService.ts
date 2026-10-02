import KafkaService from '../kafka/kafkaService';

const kafkaInstance = new KafkaService();

export class NotificationService {
  static async notifyForwarders(forwarders: string[], payload: any) {
    await Promise.all(
      forwarders.map(fwd => {
        return kafkaInstance.send({
          topic: 'SHIPMENT_NOTIFICATIONS',
          messages: [{ key: fwd, value: JSON.stringify(payload) }],
        });
      })
    );
  }
}
